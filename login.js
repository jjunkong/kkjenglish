// 원장 비밀번호 확인 — 비밀번호는 Vercel 환경변수에만 있고 DB에도 브라우저에도 없습니다.
//
// Vercel → Settings → Environment Variables
//   ADMIN_PW : 원장 비밀번호
//
// GET  → {configured:true/false}   (설정 여부만, 값은 절대 안 나갑니다)
// POST {pw} → {ok:true} 또는 401

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const REAL = (process.env.ADMIN_PW || '').trim();

  if (req.method === 'GET') {
    return res.status(200).json({ configured: !!REAL });
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'POST 만 됩니다.' });
  }
  if (!REAL) {
    return res.status(500).json({ error: 'Vercel 환경변수에 ADMIN_PW 가 없습니다.' });
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const given = String((body && body.pw) || '').trim();

  // 무차별 대입을 조금이라도 늦춥니다.
  await new Promise(r => setTimeout(r, 300));

  if (!given || given !== REAL) {
    return res.status(401).json({ ok: false, error: '비밀번호가 맞지 않습니다.' });
  }
  return res.status(200).json({ ok: true });
};
