const disciplines = [
  ["Architecture", "Объём, планировка и сценарии жизни"],
  ["Interior", "Материалы, свет и индивидуальные детали"],
  ["Landscape", "Связь дома с участком и горизонтом"],
] as const;

export function BureauCredibility() {
  return (
    <section
      aria-labelledby="approach-title"
      className="screen-section relative isolate z-[6] min-h-[100svh] scroll-mt-20 overflow-hidden bg-[#020202] px-layout py-24 text-text sm:py-32"
      id="approach"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_18%_18%,rgba(120,150,180,0.1),transparent_28%),linear-gradient(180deg,#020202_0%,#000_56%,#020202_100%)]"
      />
      <span
        aria-hidden="true"
        className="absolute right-layout top-20 font-mono text-[clamp(9rem,18vw,18rem)] leading-none tracking-[-0.09em] text-transparent [-webkit-text-stroke:1px_rgba(240,236,227,0.055)]"
      >
        07
      </span>
      <div className="relative mx-auto grid max-w-site gap-8 lg:grid-cols-[0.72fr_1.55fr]">
        <div className="border border-text/12 bg-black/88 p-5 shadow-[0_0_80px_rgba(0,0,0,0.42)] sm:p-6">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-text/50">
            FORMA / Approach
          </p>
          <p className="mt-10 max-w-xs font-mono text-[0.58rem] uppercase leading-6 tracking-[0.18em] text-text/36">
            Архитектура, интерьер, ландшафт и инженерия ведутся как
            единый контур решений.
          </p>
        </div>
        <div className="border border-text/12 bg-black/88 p-5 shadow-[0_0_80px_rgba(0,0,0,0.42)] sm:p-8">
          <h2
            className="max-w-5xl text-balance text-[clamp(3rem,7vw,7.6rem)] font-light leading-[0.88] tracking-[-0.065em]"
            id="approach-title"
          >
            Не набор услуг.
            <br />
            Одна система.
          </h2>
          <p className="mt-8 max-w-3xl text-pretty text-lg leading-8 text-text/62">
            Проект ведётся как единая система: дом отвечает участку,
            интерьер продолжает фасад, а инженерные решения поддерживают
            повседневный комфорт.
          </p>
          <dl className="mt-14 grid gap-px border border-text/12 bg-text/12 sm:grid-cols-3">
            {disciplines.map(([title, description], index) => (
              <div className="bg-[#030303] p-5" key={title}>
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-accent">
                  0{index + 1}
                </span>
                <dt
                  className="mt-10 font-mono text-xs uppercase tracking-[0.16em] text-text"
                  translate="no"
                >
                  {title}
                </dt>
                <dd className="mt-3 text-sm leading-6 text-text/55">
                  {description}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
