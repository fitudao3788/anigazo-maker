// "ca-pub-" の有無はどちらでもよい
const publisherId = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID?.replace(/^ca-pub-/, '');

/** AdSense のクライアント ID (ca-pub-...)。未設定なら広告は読み込まない */
export const ADSENSE_CLIENT = publisherId ? `ca-pub-${publisherId}` : undefined;

/** 300x250 の広告ユニットのスロット ID。未設定なら広告枠を出さない */
export const ADSENSE_SLOT = process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID;
