const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

/**
 * Returns true when real Google OAuth client credentials are configured.
 */
function isGoogleOAuthConfigured() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return false;
  if (clientId.startsWith('your_') || clientSecret.startsWith('your_')) return false;
  return true;
}

/**
 * Registers Passport strategies when required credentials are present.
 */
function configurePassport(passport) {
  if (!isGoogleOAuthConfigured()) {
    return false;
  }

  const callbackURL =
    process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback';

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const email = profile.emails && profile.emails[0] && profile.emails[0].value;
          if (!email) {
            return done(new Error('Google profile did not include an email address'));
          }

          let user = await User.findOne({
            $or: [{ googleId: profile.id }, { email }],
          });

          if (!user) {
            user = new User({
              name: profile.displayName || email.split('@')[0],
              email,
              googleId: profile.id,
              role: 'customer',
            });
            await user.save();
          } else if (!user.googleId) {
            user.googleId = profile.id;
            await user.save();
          }

          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );

  return true;
}

module.exports = { configurePassport, isGoogleOAuthConfigured };
