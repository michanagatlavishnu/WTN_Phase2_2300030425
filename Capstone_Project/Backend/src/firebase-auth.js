const { initializeApp, getApps } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

async function verifyFirebaseToken(token) {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId || !process.env.FIREBASE_WEB_API_KEY)
    throw Object.assign(new Error("Firebase login is not configured."), {
      status: 503,
    });
  const app =
    getApps().find((item) => item.name === "placement-firebase") ||
    initializeApp({ projectId }, "placement-firebase");
  let decoded;
  try {
    decoded = await getAuth(app).verifyIdToken(token);
  } catch {
    throw Object.assign(new Error("Firebase sign-in could not be verified."), {
      status: 401,
    });
  }
  if (!decoded.email || decoded.email_verified !== true)
    throw Object.assign(
      new Error(
        "Verify your Firebase email address before linking or signing in.",
      ),
      { status: 403 },
    );
  return { uid: decoded.uid, email: decoded.email.toLowerCase() };
}
module.exports = { verifyFirebaseToken };
