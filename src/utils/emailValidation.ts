export function validateEmail(email: string): string {
  const value = email.trim();

  if (!value) {
    return "Email address is required";
  }

  // Accept normal email addresses from any provider.
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(value)) {
    return "Please enter a valid email address";
  }

  return "";
}
