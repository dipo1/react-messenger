import type {Person} from '../types';

export const ME = 'me';

/** Everybody here is made up. */
export const people: Record<string, Person> = Object.fromEntries(([
    {id: ME, name: 'You', location: 'Nigeria', colors: ['#5b86e5', '#36d1dc'], isActive: true, replies: []},
    {id: 'amara', location: 'Abuja, Nigeria', name: 'Amara Bello', colors: ['#f857a6', '#ff5858'], isActive: true, replies: ['Haha, exactly!', 'Send me the link when you have it.', 'I was just about to say that.', 'Deal. Saturday then?']},
    {id: 'tunde', location: 'Lagos, Nigeria', name: 'Tunde Alabi', colors: ['#11998e', '#38ef7d'], isActive: true, replies: ['Give me five minutes.', 'It works on my machine 😅', 'Pushed. Have a look?', 'Nice one 👌']},
    {id: 'grace', location: 'Seoul, South Korea', name: 'Grace Kim', colors: ['#fc4a1a', '#f7b733'], isActive: false, lastActive: 14, replies: ['On my way!', 'Can we make it half past?', 'Sounds good to me.']},
    {id: 'mateo', location: 'Porto, Portugal', name: 'Mateo Silva', colors: ['#4776e6', '#8e54e9'], isActive: false, lastActive: 180, replies: ['No way 😂', 'Who won in the end?', 'I will bring the ball.']},
    {id: 'ines', location: 'Lyon, France', name: 'Inès Laurent', colors: ['#c94b4b', '#4b134f'], isActive: true, replies: ['Merci!', 'I love the second one.', 'Let me ask the printer.']},
    {id: 'yusuf', location: 'Izmir, Türkiye', name: 'Yusuf Demir', colors: ['#0f2027', '#2c5364'], isActive: false, lastActive: 1500, replies: ['Thanks, got it.', 'Talk tomorrow.']}
] satisfies Person[]).map((person) => [person.id, person]));
