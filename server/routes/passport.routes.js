import Router from 'express';
import passport from 'passport';

const router = new Router();

router.get('/auth/gitlab', passport.authenticate('gitlab'));
router.get('/auth/gitlab/callback', (req, res, next) => {
  passport.authenticate('gitlab', { failureRedirect: '/login' }, (err, user) => {
    if (err) {
      // use query string param to show error;
      if(err instanceof Error) {
        console.log(`oauth error: ${err.message}`);
      } else {
        console.log(`oauth error: ${err}`);
      }
      if (err.oauthError) {
        console.log('oauth error cause:', err.oauthError);
      }
      res.redirect('/login?error=gitlab');
      return;
    }

    req.logIn(user, (loginErr) => {
      if (loginErr) {
        next(loginErr);
        return;
      }
      res.redirect('/');
    });
  })(req, res, next);
});

export default router;
