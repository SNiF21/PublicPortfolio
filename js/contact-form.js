const NAME_PATTERN = /^[A-Za-zÀ-ÖØ-öø-ÿ ]+$/;
const PHONE_PATTERN = /^[0-9 ()-]+$/;

function validateContactField(field) {
  const error = document.getElementById(`${field.id}-error`);
  if (!error) return true;

  const value = field.value.trim();
  let message = "";

  if (!value && field.id !== "phone") {
    message = `${field.labels[0].textContent} is required.`;
  } else if (field.id === "name" && (value.length < 2 || value.length > 80 || !NAME_PATTERN.test(value))) {
    message = "Name must contain at least 2 letters and spaces only.";
  } else if (field.id === "subject" && (value.length < 3 || value.length > 120)) {
    message = "Subject must be between 3 and 120 characters.";
  } else if (field.id === "phone" && value && !PHONE_PATTERN.test(value)) {
    message = "Phone may contain numbers, spaces, dashes, and parentheses.";
  } else if (field.id === "message" && (value.length < 10 || value.length > 1000)) {
    message = "Message must be between 10 and 1,000 characters.";
  }

  error.textContent = message;
  field.classList.toggle("form-field-error", Boolean(message));
  field.setAttribute("aria-invalid", String(Boolean(message)));
  if (field.id === "message") {
    document.getElementById("message-count").textContent = `${value.length} / 1000 characters`;
  }
  return !message;
}

function validateContactForm(form) {
  const fields = [...form.querySelectorAll("input, textarea")];
  const isValid = fields.every(validateContactField);
  if (!isValid) {
    fields.find((field) => field.getAttribute("aria-invalid") === "true")?.focus();
  }
  return isValid;
}

document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!form?.matches("form[data-recipient]")) return;

  event.preventDefault();
  const feedback = form.querySelector(".form-feedback");
  feedback.classList.remove("form-success", "form-error-state");
  feedback.textContent = "";

  if (!validateContactForm(form)) {
    feedback.classList.add("form-error-state");
    feedback.textContent = "Please correct the highlighted fields.";
    return;
  }

  const formData = new FormData(form);
  const name = formData.get("name");
  const body = [
    `Name: ${name}`,
    `Phone: ${formData.get("phone") || "Not provided"}`,
    "",
    formData.get("message"),
  ].join("\r\n");
  const subject = formData.get("subject");
  const mailtoUrl = `mailto:${form.dataset.recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  feedback.textContent = "Your email app should open with the message ready to send. You will need to send it from there.";
  window.location.href = mailtoUrl;
});

const contactForm = document.getElementById("contact-form");
if (contactForm) {
  contactForm.querySelectorAll("input, textarea").forEach((field) => {
    field.addEventListener("blur", () => validateContactField(field));
    field.addEventListener("input", () => {
      if (field.id === "message") {
        document.getElementById("message-count").textContent = `${field.value.trim().length} / 1000 characters`;
      }
      if (field.getAttribute("aria-invalid") === "true") validateContactField(field);
    });
  });
}
