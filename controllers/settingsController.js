export const settingsPage = (req, res) => {
  // pass current theme (stored in session) to the view
  const theme = (req.session && req.session.theme) ? req.session.theme : 'light';
  res.render('settings_new', { title: 'Settings', theme });
};

export const saveTheme = (req, res) => {
  try {
    const { theme } = req.body;
    if (!req.session) return res.status(401).json({ error: 'Unauthorized' });
    if (theme !== 'dark' && theme !== 'light') return res.status(400).json({ error: 'Invalid theme' });
    req.session.theme = theme;
    return res.json({ theme });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to save theme' });
  }
};
