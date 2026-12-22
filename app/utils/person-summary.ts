import type { BiblicalPerson } from '../types/biblical';

/** A sentence on who the person was, for the best known and for kings, apostles and prophets. */
export function getPersonSignificance(person: BiblicalPerson): string | null {
  const name = person.name.toLowerCase();
  const id = person.id;

  if (id === 'GOD_FATHER') return 'The Creator and sovereign ruler of the universe, revealing Himself throughout biblical history.';
  if (id === 'JESUS') return 'The Son of God, Messiah, and Savior of mankind who died for the sins of the world and rose again.';
  if (id === 'ADAM') return 'The first man created by God, father of all humanity, whose disobedience brought sin into the world.';
  if (id === 'EVE') return 'The first woman, created by God as a companion for Adam and mother of all living.';
  if (id === 'NOAH') return 'A righteous man chosen by God to preserve humanity and animal life through the great flood.';
  if (id === 'ABRAHAM') return 'The father of faith, called by God to be the father of many nations and recipient of God\'s covenant promises.';
  if (id === 'MOSES') return 'The great prophet and lawgiver who led Israel out of Egyptian bondage and received the Ten Commandments.';
  if (id === 'DAVID') return 'The shepherd boy who became Israel\'s greatest king, a man after God\'s own heart and ancestor of Christ.';
  if (id === 'SOLOMON') return 'The wisest king in Israel\'s history, builder of the first temple and author of much biblical wisdom literature.';
  
  // Role-based significance
  if (name.includes('king') || person.name.includes('King')) return 'A ruler in biblical history who played a significant role in God\'s plan for His people.';
  if (id.includes('APOSTLE') || ['PETER', 'PAUL', 'JOHN_THE_APOSTLE'].includes(id)) return 'An apostle of Jesus Christ, chosen to spread the Gospel and establish the early church.';
  if (['ELIJAH', 'ELISHA', 'ISAIAH', 'JEREMIAH', 'DANIEL', 'EZEKIEL'].includes(id)) return 'A prophet of God who spoke His word to the people and revealed His will for Israel.';
  
  return null;
}
