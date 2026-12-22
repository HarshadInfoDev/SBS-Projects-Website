import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  OnInit,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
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

/** Indian mobile number: optional +91 / 0 prefix, then 10 digits starting 6–9. */
const INDIAN_MOBILE = /^(?:\+?91|0)?[6-9]\d{9}$/;

/** Checks the number after removing spaces, dashes, dots and brackets, however the visitor groups the digits. */
const indianMobile = (control: AbstractControl<string>): ValidationErrors | null => {
  const compact = control.value.replace(/[\s().-]/g, '');
  return !control.value || INDIAN_MOBILE.test(compact) ? null : { phone: true };
};

/** At least two characters that are not just spaces around the text. */
const REAL_NAME = /^\s*\S.*\S\s*$/;
/** Validators.email also accepts addresses without a dot in the domain, such as "a@b". */
const EMAIL_DOMAIN = /@[^\s@]+\.[^\s@]+$/;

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
  protected readonly status = signal<'idle' | 'sending' | 'sent' | 'whatsapp' | 'error'>('idle');
  protected readonly site = SITE;
  /** True once a Web3Forms key is set; the note under the form then changes to match. */
  protected readonly emailDelivery = !!SITE.enquiry.web3formsAccessKey;
  /** WhatsApp link for the last submitted enquiry (used by "Open WhatsApp again"). */
  protected readonly lastWhatsapp = signal('');
  protected readonly sentPhone = signal('');
  protected readonly submitted = signal(false);
  protected readonly sentName = signal('');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly fb = inject(FormBuilder);
  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(REAL_NAME), Validators.maxLength(80)]],
    phone: ['', [Validators.required, indianMobile]],
    email: ['', [Validators.email, Validators.pattern(EMAIL_DOMAIN), Validators.maxLength(120)]],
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
      this.focusAfterRender('[aria-invalid="true"]');
      return;
    }
    if (this.form.controls.company.value) return; // spam bot

    const v = this.form.getRawValue();
    const wa = whatsappLink(this.composeMessage());
    this.sentName.set(v.name.trim());
    this.sentPhone.set(v.phone.trim());
    this.lastWhatsapp.set(wa);

    const key = SITE.enquiry.web3formsAccessKey as string;
    if (key) {
      // 1) Primary: email the enquiry to SBS PROJECTS via Web3Forms.
      this.status.set('sending');
      try {
        // Sent as plain form data (no CORS preflight), which Web3Forms accepts.
        const body = new URLSearchParams({
          access_key: key,
          subject: `${SITE.enquiry.emailSubject} — ${v.type}`,
          from_name: 'SBS PROJECTS website',
          name: v.name,
          phone: v.phone,
          email: v.email || '—',
          project_type: v.type,
          requirement: v.message || '—',
          page: typeof location !== 'undefined' ? location.href : '',
        });
        if (v.email) body.set('replyto', v.email);
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body,
        });
        const data = (await res.json().catch(() => ({}))) as { success?: boolean };
        if (!res.ok || data.success === false) throw new Error(String(res.status));
        this.status.set('sent');
        this.form.reset({ type: v.type });
        this.submitted.set(false);
      } catch (err) {
        console.error('Enquiry delivery failed', err);
        // Keep what the visitor typed so they can use WhatsApp or call instead.
        this.status.set('error');
      }
      this.focusAfterRender('.form__msg');
      return;
    }

    // 2) Fallback (no access key yet): hand the enquiry to WhatsApp, pre-filled.
    window.open(wa, '_blank', 'noopener');
    this.status.set('whatsapp');
    this.focusAfterRender('.form__msg');
  }

  /** Moves focus (and the page, if needed) to an error or result once it is on screen. */
  private focusAfterRender(selector: string): void {
    afterNextRender(
      () => {
        const el = this.host.nativeElement.querySelector<HTMLElement>(selector);
        el?.focus({ preventScroll: true });
        el?.scrollIntoView({ block: 'center' });
      },
      { injector: this.injector },
    );
  }
}
