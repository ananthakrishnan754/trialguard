import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { config } from './index';
import { User } from '../models/User';
import { OAuthAccount } from '../models/OAuthAccount';

export function configurePassport(): void {
  passport.use(
    new GoogleStrategy(
      {
        clientID: config.google.clientId,
        clientSecret: config.google.clientSecret,
        callbackURL: config.google.callbackUrl,
        scope: ['openid', 'profile', 'email'],
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          let user = await User.findOne({ googleId: profile.id });

          if (!user) {
            const email = profile.emails?.[0]?.value;
            if (!email) {
              return done(new Error('No email found from Google'), undefined);
            }

            user = await User.findOne({ email });

            if (user) {
              user.googleId = profile.id;
              user.authProvider = 'google';
              await user.save();
            } else {
              user = await User.create({
                email,
                name: profile.displayName,
                avatar: profile.photos?.[0]?.value,
                authProvider: 'google',
                googleId: profile.id,
              });
            }
          }

          return done(null, user);
        } catch (error) {
          return done(error as Error, undefined);
        }
      }
    )
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await User.findById(id);
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });
}
