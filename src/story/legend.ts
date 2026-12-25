/** The story as people tell it. It plays before anything else, and it is wrong in one important way. */
export type Page = 'edge' | 'giant' | 'march' | 'heart' | 'nest' | 'windows' | 'dark';
export const LEGEND: { page: Page; line: string }[] = [
  { page: 'edge', line: 'At the edge of the world, where the road runs out, there was a castle.' },
  { page: 'edge', line: 'And in the castle lived the most terrible lord that anybody had ever heard of.' },
  { page: 'giant', line: 'They said that he was as tall as a storm. They said that he once shouted at the sun, and it set.' },
  { page: 'march', line: 'So the kings sent heroes. A hundred of them, with swords.' },
  { page: 'march', line: 'Every one of them was home by morning. Not one of them would ever say why.' },
  { page: 'heart', line: 'Then something happened to him that no sword could have done.' },
  { page: 'heart', line: 'It hurt too much to keep. So one night, in the rain, he took out his heart.' },
  { page: 'nest', line: 'He hid it in a needle. The needle in an egg. The egg in a duck. The duck in a hare. The hare in an iron chest.' },
  { page: 'nest', line: 'And then he forgot where he had put it. That was the idea.' },
  { page: 'windows', line: 'One by one, the lights went out. Nobody came to the door any more, and he never asked why.' },
  { page: 'windows', line: 'That was a hundred years ago.' },
  { page: 'dark', line: 'That is how they tell it.' },
  { page: 'dark', line: 'They leave out the part about the tea.' },
];
