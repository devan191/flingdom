/** The story as people tell it. It plays before anything else, and it leaves one person out. */
export type Page = 'edge' | 'giant' | 'march' | 'heart' | 'away' | 'windows' | 'dark';
export const LEGEND: { page: Page; line: string; knock?: true }[] = [
  { page: 'edge', line: 'At the edge of the world, where the road runs out, there was a castle.' },
  { page: 'edge', line: 'A demon was king there. He knew all of his people by name.' },
  { page: 'giant', line: 'The other kings told stories about him. They said that he was as tall as a storm.' },
  { page: 'march', line: 'So they sent heroes to kill him. A hundred of them, with swords.' },
  { page: 'march', line: 'Ninety-nine came home by morning, and would not say why. The last one never came home at all.' },
  { page: 'heart', line: 'Many years later, the demon king lost somebody.' },
  { page: 'heart', line: 'It hurt too much to carry. So he called his oldest servant, and he said, "Take it out."' },
  { page: 'away', line: 'The servant carried it away in the rain. It was so heavy that it broke.' },
  { page: 'away', line: 'He hid the pieces a long way apart, and he promised never to say where.' },
  { page: 'windows', line: 'One by one, the lights went out. People came to the door, and knocked, and nobody answered.' },
  { page: 'windows', line: 'After a while, they stopped coming.' },
  { page: 'dark', line: 'That was a hundred years ago.' },
  { page: 'dark', line: 'Tonight, somebody knocked.', knock: true },
];
