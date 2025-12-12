// src/config/passport.ts
import passport from "passport";
import { Strategy as DiscordStrategy, Profile } from "passport-discord";
import User, { IUser } from "../models/User";
import dotenv from "dotenv";

dotenv.config();

passport.serializeUser((user: any, done) => done(null, user._id.toString()));

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await User.findById(id).lean().exec();
    if (!user) {
      console.warn(`Deserialize: User not found for id ${id}`);
      return done(null, null);
    }
    done(null, user);
  } catch (err) {
    console.error("Deserialize error:", err);
    done(err, null);
  }
});

passport.use(
  new DiscordStrategy(
    {
      clientID: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
      callbackURL: process.env.DISCORD_CALLBACK_URL!,
      scope: ["identify", "email"],
    },
    // Note types: passport expects done(error, user | false, info?)
    async (_accessToken: string, _refreshToken: string, profile: Profile, done: (err: any, user?: IUser | false) => void) => {
      try {
        console.log("Discord profile received:", {
          id: profile.id,
          username: profile.username,
          email: profile.email,
        });

        const email = profile.email || `${profile.id}@discord-user.com`;

        // Find user by Discord ID
        let user = await User.findOne({ discordId: profile.id }).exec();
        if (user) {
          user.discordUsername = profile.username;
          user.discordAvatar = profile.avatar ?? undefined;
          if (profile.email) user.email = profile.email;
          await user.save();
          return done(null, user);
        }

        // Find user by email and link Discord
        user = await User.findOne({ email }).exec();
        if (user) {
          user.discordId = profile.id;
          user.discordUsername = profile.username;
          user.discordAvatar = profile.avatar ?? undefined;
          await user.save();
          return done(null, user);
        }

        // Create new user
        user = new User({
          name: profile.username,
          email,
          discordId: profile.id,
          discordUsername: profile.username,
          discordAvatar: profile.avatar ?? undefined,
          password: Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8),
          role: "visitor",
        });

        await user.save();
        return done(null, user);
      } catch (err) {
        console.error("Discord strategy error:", err);
        return done(err, false);
      }
    }
  )
);

export default passport;
