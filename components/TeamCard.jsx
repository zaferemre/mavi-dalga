import ListItem from "./shed/ListItem";
import { upTR } from "./shed/nav";

/** Team member card in the shed work-grid style. */
const TeamCard = ({ member, onClick, className = "", style }) => {
  const img = member?.image?.asset?.url || "/logoBig.webp";
  const name = member?.name || "";
  return (
    <ListItem
      onClick={onClick}
      image={img}
      imageAlt={name}
      tags={member?.role ? [upTR(member.role)] : undefined}
      title={upTR(name)}
      excerpt={member?.role}
      cursor="TANIŞ"
      aspect="4 / 5"
      sizes="(min-width: 1024px) 33vw, 100vw"
      className={className}
      style={style}
    />
  );
};

export default TeamCard;
