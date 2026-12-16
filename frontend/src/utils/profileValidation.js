
export function normalizeProfile(data = {}) {
  return {
    name: String(data.name ?? "").trim(),

    email: String(data.email ?? "")
      .trim()
      .toLowerCase(),

    phone: String(data.phone ?? "")
      .trim()
      .replace(/[\s-]/g, "")
      .replace(/^\+91/, ""),

    preferredLanguage:
      data.preferredLanguage ?? "en",
  };
}

export function validateProfile(data) {
  const profile = normalizeProfile(data);
  const errors = {};

  if (
    !profile.name ||
    profile.name.length > 100
  ) {
    errors.name = "invalidName";
  }

  if (
    profile.email.length > 254 ||
    (
      profile.email !== "" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        profile.email
      )
    )
  ) {
    errors.email = "invalidEmail";
  }

  if (
    profile.phone !== "" &&
    !/^[6-9]\d{9}$/.test(profile.phone)
  ) {
    errors.phone = "invalidPhone";
  }

  if (
    !["en", "hi"].includes(
      profile.preferredLanguage
    )
  ) {
    errors.preferredLanguage =
      "invalidLanguage";
  }

  return errors;
}

export function getProfileChanges(
  original,
  updated
) {
  const previous = normalizeProfile(original);
  const next = normalizeProfile(updated);

  return Object.fromEntries(
    Object.entries(next).filter(
      ([key, value]) => previous[key] !== value
    )
  );
}

export function getByteLength(value) {
  return new TextEncoder().encode(value).length;
}

export function validatePasswordChange({
  currentPassword = "",
  newPassword = "",
  confirmPassword = "",
} = {}) {
  const errors = {};

  if (
    !currentPassword ||
    getByteLength(currentPassword) > 72
  ) {
    errors.currentPassword =
      "invalidCurrentPassword";
  }

  if (
    newPassword.length < 12 ||
    !newPassword.trim() ||
    getByteLength(newPassword) > 72
  ) {
    errors.newPassword =
      "invalidNewPassword";
  } else if (
    currentPassword === newPassword
  ) {
    errors.newPassword = "samePassword";
  }

  if (
    !confirmPassword ||
    confirmPassword !== newPassword
  ) {
    errors.confirmPassword =
      "passwordMismatch";
  }

  return errors;
}
