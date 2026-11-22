import "server-only";

type RoleCandidate = {
  email: string;
  emailVerified: boolean;
  role?: string | null;
};

const initialAdminEmail = "Officialmustakin93@gmail.com";

export function shouldBeInitialAdmin(
  email: string,
  emailVerified: boolean,
): boolean {
  return (
    emailVerified &&
      email.trim().toLowerCase() === initialAdminEmail.toLowerCase()
  );
}

export function isSalonBookAdmin(user: RoleCandidate): boolean {
  return user.role === "admin" && shouldBeInitialAdmin(user.email, user.emailVerified);
}
