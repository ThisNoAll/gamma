import { User } from "@prisma/client";

import { prisma } from "@/lib/prisma/client";

export async function getCurrentUser(): Promise<User> {
  const user = await prisma.user.findFirst({
    orderBy: { createdAt: "asc" }
  });

  if (!user) {
    throw new Error("Nincs felhasználó az adatbázisban.");
  }

  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await getCurrentUser();

  if (user.role !== "ADMIN") {
    throw new Error("Ehhez admin jogosultság szükséges.");
  }

  return user;
}
