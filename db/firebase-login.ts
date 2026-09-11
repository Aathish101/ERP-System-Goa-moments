type FirebaseLoginResult = {
  localId: string;
  idToken: string;
  refreshToken: string;
  expiresIn: string;
};

export async function signInWithFirebase(
  email: string,
  password: string,
): Promise<FirebaseLoginResult> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

  if (!apiKey) {
    throw new Error("Firebase API key is not configured");
  }

  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
        returnSecureToken: true,
      }),
    },
  );

  const data = await response.json() as {
    localId?: string;
    idToken?: string;
    refreshToken?: string;
    expiresIn?: string;
    error?: {
      message?: string;
    };
  };

  if (!response.ok || !data.localId || !data.idToken) {
    throw new Error("Incorrect username or password");
  }

  return {
    localId: data.localId,
    idToken: data.idToken,
    refreshToken: data.refreshToken ?? "",
    expiresIn: data.expiresIn ?? "",
  };
}
