const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const db = require('./database');

// Serialize user
passport.serializeUser((user, done) => {
    done(null, user.id);
});

// Deserialize user
passport.deserializeUser((id, done) => {
    db.get('SELECT * FROM users WHERE id = ?', [id], (err, user) => {
        done(err, user);
    });
});

// Google Strategy
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL
    }, (accessToken, refreshToken, profile, done) => {
        const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;

        if (!email) {
            return done(new Error('No email found from Google'));
        }

        db.get('SELECT * FROM users WHERE provider = ? AND provider_id = ?',
            ['google', profile.id],
            (err, user) => {
                if (err) return done(err);

                if (user) {
                    // Update tokens
                    db.run('UPDATE users SET access_token = ?, refresh_token = ? WHERE id = ?',
                        [accessToken, refreshToken, user.id],
                        (err) => {
                            if (err) return done(err);
                            return done(null, user);
                        }
                    );
                } else {
                    // Create new user
                    db.run(
                        'INSERT INTO users (email, provider, provider_id, display_name, access_token, refresh_token) VALUES (?, ?, ?, ?, ?, ?)',
                        [email, 'google', profile.id, profile.displayName, accessToken, refreshToken],
                        function (err) {
                            if (err) return done(err);
                            db.get('SELECT * FROM users WHERE id = ?', [this.lastID], (err, user) => {
                                return done(err, user);
                            });
                        }
                    );
                }
            }
        );
    }));
}

// GitHub Strategy
if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
    passport.use(new GitHubStrategy({
        clientID: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        callbackURL: process.env.GITHUB_CALLBACK_URL
    }, (accessToken, refreshToken, profile, done) => {
        const email = profile.emails && profile.emails[0] ? profile.emails[0].value : `${profile.username}@github.local`;

        db.get('SELECT * FROM users WHERE provider = ? AND provider_id = ?',
            ['github', profile.id],
            (err, user) => {
                if (err) return done(err);

                if (user) {
                    // Update tokens
                    db.run('UPDATE users SET access_token = ?, refresh_token = ? WHERE id = ?',
                        [accessToken, refreshToken, user.id],
                        (err) => {
                            if (err) return done(err);
                            return done(null, user);
                        }
                    );
                } else {
                    // Create new user
                    db.run(
                        'INSERT INTO users (email, provider, provider_id, display_name, access_token, refresh_token) VALUES (?, ?, ?, ?, ?, ?)',
                        [email, 'github', profile.id, profile.displayName || profile.username, accessToken, refreshToken],
                        function (err) {
                            if (err) return done(err);
                            db.get('SELECT * FROM users WHERE id = ?', [this.lastID], (err, user) => {
                                return done(err, user);
                            });
                        }
                    );
                }
            }
        );
    }));
}

module.exports = passport;
