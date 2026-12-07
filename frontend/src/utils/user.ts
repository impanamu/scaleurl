import { UserProfileResponse } from '../types';

export interface UserDisplayInfo {
  displayName: string;
  fullName: string; // alias for backwards compatibility
  firstName: string; // alias for backwards compatibility
  initials: string;
  email: string;
}

/**
 * Derives user display name and avatar initials strictly from the authenticated user profile.
 *
 * Backend returns: { id: number, email: string, created_at: string } without a separate name column.
 * In accordance with requirements:
 * - Uses the email prefix as the display name (e.g. user@example.com -> "user", john.doe@example.com -> "john.doe")
 * - Derives initials dynamically from the prefix (e.g. "john.doe" -> "JD", "alex" -> "AL", "u" -> "U")
 * - Does not invent any full names or hardcode personal info
 */
export function getUserDisplayInfo(user: UserProfileResponse | null): UserDisplayInfo {
  if (!user || !user.email) {
    return {
      displayName: '',
      fullName: '',
      firstName: '',
      initials: 'U',
      email: '',
    };
  }

  const email = user.email.trim();
  const prefix = email.split('@')[0] || '';
  const displayName = prefix || 'User';

  // Derive initials dynamically from the display name / prefix
  let initials = '';
  // Split on dots, underscores, hyphens or pluses if present (e.g., john.doe, jane_smith)
  const segments = prefix.split(/[._\-+]/).filter(Boolean);
  if (segments.length >= 2) {
    initials = (segments[0][0] + segments[1][0]).toUpperCase();
  } else if (prefix.length >= 2) {
    initials = prefix.slice(0, 2).toUpperCase();
  } else if (prefix.length === 1) {
    initials = prefix.toUpperCase();
  } else {
    initials = 'U';
  }

  return {
    displayName,
    fullName: displayName,
    firstName: displayName,
    initials,
    email,
  };
}
