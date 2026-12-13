export const SITE = {
  title: 'Reginald Cheng',
  tagline: 'Bike touring, 360° & drone storytelling, coffee, and life on the road.',
  shortRole: 'Bike Touring · 360° & Drone · Open Source',
  description:
    'Personal adventure journal, bike touring ride logs, DJI drone tests, 360° VR captures, and YouTube films by Reginald Cheng.',
  author: 'Reginald Cheng',
  avatar:
    'https://yt3.googleusercontent.com/N_fxJeoZr3e2Tmftd2WZBE1iBLHjPJqWTwVJJf8tq6nND7v14qDBtHYcnJAeMjIujJUSOYT38g=s900-c-k-c0x00ffffff-no-rj',
  heroBanner:
    'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjffFLd1for67wrQrtCZnbdRmLOm8adGvnficaVFbIYUHx0DTjsMxC7YhM2YLju1Tw93X_DqCtbvcqOYdmH8mWGzai9Lm5FL65pXSak_ikLsK8CgJXAUK0ffM8Zpe01QxNvfL7QrwOrtDZzSEcOfJ0SLeeVBbujglgrRp_FGfwIYgfq8mSnPGaigoBWmGQ/s1600/GOPR2921.JPG',
  links: {
    youtube: 'https://www.youtube.com/@reginaldcheng',
    youtubeChannelId: 'UCgVH3VBFj23twy6sBE1tMMw',
    academicsYoutube: 'https://www.youtube.com/@reginaldcheng',
    blogger: 'https://rscheng.blogspot.com/',
    flickr: 'https://www.flickr.com/photos/102577705@N05',
    github: 'https://github.com/rscheng0707',
    x: 'https://x.com/parallaxcore',
    xHandle: '@parallaxcore',
    strava: 'https://www.strava.com/athletes/29679904',
    komoot: 'https://www.komoot.com/user/868315199407',
  },
  // Optional page visit analytics — fill in whichever free provider you prefer:
  analytics: {
    goatcounterCode: 'reginaldcheng', // https://reginaldcheng.goatcounter.com
    cloudflareToken: '', // Cloudflare Web Analytics beacon token
    ga4Id: '', // Google Analytics 4 Measurement ID, e.g. 'G-XXXXXXXXXX'
  },
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Bike Tours', href: '/topics/biketour/' },
    { label: 'Videos', href: '/videos/' },
    { label: 'Photos', href: '/photos/' },
    { label: '360° & VR', href: '/360/' },
    { label: 'About & Code', href: '/about/' },
  ],
};

export function labelToSlug(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatViews(views: number): string {
  if (!views || views <= 0) return '';
  if (views >= 1000) {
    return `${(views / 1000).toFixed(views >= 10000 ? 0 : 1)}K views`;
  }
  return `${views} views`;
}
