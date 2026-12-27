import {
  Asterisk,
  BookOpen,
  Cable,
  CircleDot,
  Compass,
  Flower2,
  HandHeart,
  Handshake,
  HeartPulse,
  House,
  Mountain,
  Pickaxe,
  Shapes,
  Sprout,
  Sunrise,
  Sun,
  TreePine,
} from 'lucide-react';

const companyLogos = {
  'Goodkind Studio': { icon: Flower2, background: '#e6ede0', color: '#49653f' },
  Fieldnotes: { icon: BookOpen, background: '#e4eceb', color: '#456d69' },
  'Sunday Supply': { icon: Sun, background: '#f1eadc', color: '#98723f' },
  Morrow: { icon: Sunrise, background: '#eee6e8', color: '#8c5e68' },
  'Common Practice': { icon: CircleDot, background: '#e9e9e2', color: '#6d745b' },
  'Juniper Labs': { icon: Sprout, background: '#e5eee5', color: '#4e7554' },
  'Aster & Row': { icon: Asterisk, background: '#f0e8df', color: '#9a6847' },
  'Brightside Health': { icon: HandHeart, background: '#f3e8df', color: '#a16848' },
  'Atlas Works': { icon: Mountain, background: '#e5e9ed', color: '#586d82' },
  'Kindred Collective': { icon: Handshake, background: '#eee7e9', color: '#865d70' },
  Copperline: { icon: Cable, background: '#eee9df', color: '#886a42' },
  Gatherwell: { icon: Shapes, background: '#e5ece9', color: '#4c766b' },
  'Quarry Digital': { icon: Pickaxe, background: '#e9e8e3', color: '#686b5e' },
  'Solace Care': { icon: HeartPulse, background: '#f0e7e8', color: '#96636a' },
  'Lumen House': { icon: House, background: '#efe9dc', color: '#8a7046' },
  'Pinecone Creative': { icon: TreePine, background: '#e5ece3', color: '#56704e' },
  'Meridian Cloud': { icon: Compass, background: '#e5eaf0', color: '#5c6e87' },
  'Cedar & Slate': { icon: TreePine, background: '#e5e9e3', color: '#65745d' },
};

function CompanyLogo({ company }) {
  const logo = companyLogos[company];
  const initials = company.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  if (!logo) {
    return <div className={`company-mark mark-${company.length % 5}`} aria-hidden="true">{initials}</div>;
  }

  const Icon = logo.icon;
  return (
    <div className="company-mark" style={{ backgroundColor: logo.background, color: logo.color }} aria-hidden="true">
      <Icon size={25} strokeWidth={1.8} />
    </div>
  );
}

export default CompanyLogo;
