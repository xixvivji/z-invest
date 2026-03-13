import type { ReactNode } from "react";
import CardBackground from "@/shared/assets/card/card.svg";

interface AccountOpenHeroCardProps {
  title: ReactNode;
  description?: string;
}

const AccountOpenHeroCard = ({
  title,
  description,
}: AccountOpenHeroCardProps) => {
  return (
    <section className="relative mb-4 overflow-hidden rounded-[22px] bg-white p-5">
      <img
        src={CardBackground}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />

      <div className="relative z-10">
        <h1 className="text-[25px] font-semibold leading-[1.15] tracking-[-0.03em] text-[#1f2335]">
          {title}
        </h1>
        {description ? (
          <p className="mt-3 text-[15px] font-medium text-[#6f7890]">
            {description}
          </p>
        ) : null}
      </div>
    </section>
  );
};

export default AccountOpenHeroCard;
