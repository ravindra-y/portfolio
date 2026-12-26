interface SakugaButtonElement extends HTMLElement {
  disabled: boolean;
  done(hold?: number): void;
}

const CONTACT_FORM_ENDPOINT = '/api/contact';

const contactForm = document.getElementById(
  'contact-form',
) as HTMLFormElement | null;
const contactSubmitBtn = document.getElementById(
  'contact-submit-btn',
) as SakugaButtonElement | null;
const contactSubmitLabel = document.getElementById('contact-submit-label');
const contactFormStatus = document.getElementById('contact-form-status');
const contactFormFields = document.getElementById('contact-form-fields');
const contactFormSuccess = document.getElementById('contact-form-success');
const contactSuccessMessage = document.getElementById(
  'contact-success-message',
);

let contactSuccessTimeoutId: ReturnType<typeof setTimeout> | null = null;
let contactSuccessDelayId: ReturnType<typeof setTimeout> | null = null;
let isSubmitting = false;

type StatusTone = 'neutral' | 'success' | 'error';

interface ContactPayload {
  name: string;
  email: string;
  message: string;
  source: string;
  honey: string;
}

interface ContactApiResponse {
  ok?: boolean;
  stored?: boolean;
  message?: string;
  error?: string;
}

function setContactFormStatus(message: string, tone: StatusTone = 'neutral') {
  if (!contactFormStatus) return;

  contactFormStatus.textContent = message;
  contactFormStatus.classList.remove(
    'hidden',
    'text-neo-green',
    'text-neo-red',
    'text-gray-600',
  );

  if (tone === 'success') {
    contactFormStatus.classList.add('text-neo-green');
    return;
  }

  if (tone === 'error') {
    contactFormStatus.classList.add('text-neo-red');
    return;
  }

  contactFormStatus.classList.add('text-gray-600');
}

function setContactFormView(isSuccess: boolean) {
  if (!contactForm) return;

  if (isSuccess) {
    contactForm.classList.add('contact-form--success');

    if (contactFormSuccess) {
      contactFormSuccess.setAttribute('aria-hidden', 'false');
      contactFormSuccess.style.opacity = '1';
      contactFormSuccess.style.pointerEvents = 'auto';
      contactFormSuccess.style.transform = 'scale(1)';
    }

    if (contactFormFields) {
      contactFormFields.setAttribute('aria-hidden', 'true');
      contactFormFields.style.opacity = '0';
      contactFormFields.style.pointerEvents = 'none';
      contactFormFields.style.transform = 'translateY(-8px) scale(0.98)';
    }
    return;
  }

  contactForm.classList.remove('contact-form--success');

  if (contactFormSuccess) {
    contactFormSuccess.setAttribute('aria-hidden', 'true');
    contactFormSuccess.style.opacity = '0';
    contactFormSuccess.style.pointerEvents = 'none';
    contactFormSuccess.style.transform = 'scale(0.98)';
  }

  if (contactFormFields) {
    contactFormFields.removeAttribute('aria-hidden');
    contactFormFields.style.opacity = '1';
    contactFormFields.style.pointerEvents = 'auto';
    contactFormFields.style.transform = 'translateY(0) scale(1)';
  }
}

function resetContactFormSuccess() {
  setContactFormView(false);

  if (contactSuccessDelayId) {
    clearTimeout(contactSuccessDelayId);
    contactSuccessDelayId = null;
  }

  if (contactSuccessTimeoutId) {
    clearTimeout(contactSuccessTimeoutId);
    contactSuccessTimeoutId = null;
  }
}

function showContactFormSuccess(message?: string) {
  if (contactSuccessMessage && message) {
    contactSuccessMessage.textContent = message;
  }

  setContactFormView(true);

  if (contactSuccessTimeoutId) {
    clearTimeout(contactSuccessTimeoutId);
  }

  contactSuccessTimeoutId = setTimeout(() => {
    resetContactFormSuccess();
  }, 5000);
}

async function postContactPayload(
  payload: ContactPayload,
): Promise<ContactApiResponse> {
  const response = await fetch(CONTACT_FORM_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const result = (await response.json().catch(() => ({}))) as ContactApiResponse;
  if (response.ok && result.ok) {
    return result;
  }

  const errorMessage =
    typeof result.error === 'string' && result.error.trim().length > 0
      ? result.error.trim()
      : 'Unable to send message right now.';

  throw new Error(errorMessage);
}

if (contactForm) {
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    resetContactFormSuccess();

    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    const formData = new FormData(contactForm);
    const payload: ContactPayload = {
      name: String(formData.get('name') ?? '').trim(),
      email: String(formData.get('email') ?? '').trim(),
      message: String(formData.get('message') ?? '').trim(),
      source: String(formData.get('source') ?? 'portfolio-contact-form').trim(),
      honey: String(formData.get('_honey') ?? '').trim(),
    };

    if (payload.honey.length > 0) {
      return;
    }

    isSubmitting = true;
    if (contactSubmitBtn) {
      contactSubmitBtn.disabled = true;
    }

    if (contactSubmitLabel) {
      contactSubmitLabel.textContent = 'TRANSMITTING...';
    }

    setContactFormStatus('Sending transmission...', 'neutral');

    try {
      const result = await postContactPayload(payload);
      contactForm.reset();

      const successMessage =
        typeof result.message === 'string' && result.message.trim().length > 0
          ? result.message.trim()
          : 'Transmission received. I will reach out shortly.';

      setContactFormStatus(
        successMessage,
        result.stored ? 'neutral' : 'success',
      );

      if (contactSubmitBtn) {
        contactSubmitBtn.disabled = false;
      }
      if (contactSubmitLabel) {
        contactSubmitLabel.textContent = 'TRANSMIT DATA';
      }
      // Land the Sakuga checkmark before fading to the confirmation card.
      contactSubmitBtn?.done?.(1.8);

      contactSuccessDelayId = setTimeout(() => {
        contactSuccessDelayId = null;
        isSubmitting = false;
        showContactFormSuccess(successMessage);
      }, 1100);
    } catch (error) {
      isSubmitting = false;
      console.error('Contact form submit error:', error);
      const message =
        error instanceof Error && error.message.trim().length > 0
          ? error.message.trim()
          : 'Delivery failed. Please retry or email me directly.';
      setContactFormStatus(message, 'error');
      if (contactSubmitBtn) {
        contactSubmitBtn.disabled = false;
      }
      if (contactSubmitLabel) {
        contactSubmitLabel.textContent = 'TRANSMIT DATA';
      }
    }
  });
}
