const router = require("express").Router();

const getAccessToken = async (code) => {
 const params = new URLSearchParams();
  params.append('grant_type', 'authorization_code');
  params.append('code', code);
  params.append('redirect_uri', 'http://localhost:3000/api/linkedin/callback'); // უნდა ემთხვეოდეს Console-ში
  params.append('client_id', process.env.LINKEDIN_CLIENT_ID);
  params.append('client_secret', process.env.LINKEDIN_CLIENT_SECRET);

  const response = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: params.toString()
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('LinkedIn token error:', errorText);
    throw new Error(`LinkedIn AccessToken request failed: ${errorText}`);
  }

  const data = await response.json();
  return data; // { access_token, expires_in }
}

const getUserData = async(accessToken) => {
      const response = await fetch('https://api.linkedin.com/v2/userinfo', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`
    },
  });
    if (!response.ok) {
    const errorText = await response.text();
    console.error('LinkedIn token error:', errorText);
    throw new Error(`LinkedIn AccessToken request failed: ${errorText}`);
  }

  const userData = await response.json();
  return userData
}
// 1. Frontend → ამ როუტს ეძახის, რომ გადამისამართდეს LinkedIn-ზე
router.get("/callback", async (req, res) => {
 try {
    const { code } = req.query;
    if (!code) return res.status(400).json({ error: 'Code not provided' });

    const accessToken = await getAccessToken(code);
    const userData = await getUserData(accessToken.access_token);
    res.status(200).json({ userData });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});


module.exports = router;