import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SITE, whatsappLink } from '../../../data/site.config';
import { Icon } from '../icon/icon';

export const PROJECT_TYPES = [
  'Residential interior',
  'Commercial interior',
  'Modular kitchen',
  'Furniture',
  'Turnkey project',
  'Project execution',
] as const;

/** Indian mobile number: optional +91 / 0 prefix, 10 digits starting 6–9; spaces and dashes allowed. */
const INDIAN_MOBILE = /^(?:\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}$/;

@Component({
  selector: 'app-enquiry-form',
  imports: [ReactiveFormsModule, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './enquiry-form.html',
  styleUrl: './enquiry-form.scss',
})
export class EnquiryForm implements OnInit {
  /** Unique prefix so two forms on one page never share element IDs. */
  readonly idPrefix = input('enq');
  /** Pre-select a project type (e.g. from a service's "Enquire" button). */
  readonly presetType = input<string | null>(null);
  /** Pre-fill the requirement box (e.g. "Interested in the Signature package"). */
  readonly presetMessage = input<string | null>(null);

  protected readonly types = PROJECT_TYPES;
  protected readonly status = signal<'idle' | 'sending' | 'sent' | 'error'>('idle');
  protected readonly submitted = signal(false);
  protected readonly sentName = signal('');

  private readonly fb = inject(FormBuilder);
  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    phone: ['', [Validators.required, Validators.pattern(INDIAN_MOBILE)]],
    email: ['', [Validators.email, Validators.maxLength(120)]],
    type: [PROJECT_TYPES[0] as string],
    message: ['', [Validators.maxLength(1000)]],
    company: [''], // honeypot — real visitors never see or fill this
  });

  ngOnInit(): void {
    const type = this.presetType();
    if (type && (PROJECT_TYPES as readonly string[]).includes(type)) this.form.controls.type.setValue(type);
    const msg = this.presetMessage();
    if (msg) this.form.controls.message.setValue(msg);
  }

  protected invalid(name: 'name' | 'phone' | 'email'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
  }

  protected whatsappHref(): string {
    return whatsappLink(this.composeMessage());
  }

  private composeMessage(): string {
    const v = this.form.getRawValue();
    return [
      'Hi SBS Projects, I have an enquiry.',
      v.name && `Name: ${v.name}`,
      v.phone && `Phone: ${v.phone}`,
      v.email && `Email: ${v.email}`,
      `Project: ${v.type}`,
      v.message && `Requirement: ${v.message}`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  async submit(): Promise<void> {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      queueMicrotask(() => document.querySelector<HTMLElement>(`#${this.idPrefix()}-form [aria-invalid="true"]`)?.focus());
      return;
    }
    if (this.form.controls.company.value) return; // spam bot

    this.sentName.set(this.form.controls.name.value.trim());

    if (SITE.enquiryDelivery === 'netlify') {
      this.status.set('sending');
      try {
        const body = new URLSearchParams({ 'form-name': 'enquiry', ...this.form.getRawValue() });
        const res = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body.toString(),
        });
        if (!res.ok) throw new Error(String(res.status));
        this.status.set('sent');
      } catch {
        this.status.set('error');
        return;
      }
    } else {
      window.open(whatsappLink(this.composeMessage()), '_blank', 'noopener');
      this.status.set('sent');
    }

    this.form.reset({ type: this.form.controls.type.value });
    this.submitted.set(false);
  }
}
