import { useState } from "react";
import { ArrowUpRight, MoveHorizontal } from "lucide-react";
import { publications, works } from "../content/papers";
import { identity } from "../content/site";

export function Experiment({ index, sk }: { index: number; sk: boolean }) {
  const [aligned, setAligned] = useState(false);
  const [point, setPoint] = useState(0),
    [pos, setPos] = useState(50);
  const t = (a: string, b: string) => (sk ? b : a);
  const landmarks = [
    [41, 48],
    [59, 47],
    [50, 60],
    [49, 69],
  ];
  const labels = sk
    ? ["Oko vľavo", "Oko vpravo", "Nos", "Ústa"]
    : ["Left eye", "Right eye", "Nose", "Mouth"];
  const [x, y] = landmarks[point];
  if (index === 0)
    return (
      <figure className="demo-frame">
        <div className="pair">
          {[0, 1].map((n) => (
            <div key={n}>
              <div
                className="shift-photo"
                style={{
                  transform: n
                    ? "translate(-6%,2%) scale(1.19)"
                    : "scale(1.04)",
                }}
              >
                <img
                  src={"./" + identity.portrait.file}
                  loading="lazy"
                  alt={identity.name}
                />
                {landmarks.map(([u, v], i) => (
                  <button
                    key={i}
                    style={{ left: u + "%", top: v + "%" }}
                    aria-label={(n ? "B · " : "A · ") + labels[i]}
                    onClick={() => setPoint(i)}
                    aria-pressed={i === point}
                  />
                ))}
              </div>
              <b>{n ? "B" : "A"}</b>
            </div>
          ))}
          <svg
            className="correspondence"
            viewBox="0 0 200 103"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line
              key={point}
              x1={50 + (x - 50) * 1.04}
              y1={(50 + (y - 50) * 1.04) * 1.03}
              x2={144 + (x - 50) * 1.19}
              y2={(52 + (y - 50) * 1.19) * 1.03}
            />
          </svg>
        </div>
        <div className="match-strip">
          <div
            style={{
              backgroundImage: "url(./" + identity.portrait.file + ")",
              backgroundPosition: x + "% " + y + "%",
            }}
          />
          <span>
            {t(
              "Select a feature in either image.",
              "Vyber bod na jednej zo snímok.",
            )}
            <strong>{labels[point]} · A ↔ B</strong>
          </span>
        </div>
        <figcaption>
          {t(
            "Manual correspondences on a shifted crop, not KRAFT output.",
            "Ručné páry bodov na posunutom výreze, nie výstup KRAFT.",
          )}
        </figcaption>
      </figure>
    );
  if (index === 1)
    return (
      <figure className="demo-frame">
        <div className="filmstrip">
          {[-4, Math.round((pos - 50) * 0.08), 4].map((n, i) => (
            <div key={i}>
              <img
                loading="lazy"
                src={
                  "./avatar/view-" +
                  String((32 + n) % 32).padStart(2, "0") +
                  ".webp"
                }
                alt={identity.name}
              />
              <b>
                {i === 1
                  ? t("View", "Pohľad") + " " + (n > 0 ? "+" : "") + n
                  : i
                    ? "B"
                    : "A"}
              </b>
            </div>
          ))}
        </div>
        <label>
          <MoveHorizontal size={17} />
          {t("Change viewpoint", "Zmeniť pohľad")}
          <input
            type="range"
            min="0"
            max="100"
            step="12.5"
            value={pos}
            onChange={(e) => setPos(+e.target.value)}
          />
        </label>
        <figcaption>
          {t(
            "Recorded video frames show the target viewpoint, not a synthesized result.",
            "Snímky z videa ukazujú cieľový pohľad, nie výsledok syntézy.",
          )}
        </figcaption>
      </figure>
    );
  return (
    <figure className="demo-frame">
      <button
        className="seam-button"
        aria-pressed={aligned}
        onClick={() => setAligned(!aligned)}
      >
        {aligned
          ? t("After · show original seam", "Po · ukázať pôvodný šev")
          : t("Before · align the railing", "Pred · zarovnať zábradlie")}
      </button>
      <div className="seam-plate">
        {[0, 1].map((n) => (
          <div
            key={n}
            style={{ clipPath: n ? "inset(0 0 0 " + pos + "%)" : undefined }}
          >
            <img src="./danube.svg" loading="lazy" alt="Bratislava" />
            <svg viewBox="0 0 600 400">
              <g
                transform={"translate(" + n * (aligned ? 0 : 48) + " 0)"}
                fill="#142229"
              >
                <path d="M-60 178L650 296V319L-60 201Z" />
                {[-40, 65, 170, 275, 380, 485, 590].map((a) => (
                  <path
                    key={a}
                    d={
                      "M" +
                      a +
                      " " +
                      (190 + a * 0.165) +
                      "v225h16V" +
                      (190 + a * 0.165) +
                      "Z"
                    }
                  />
                ))}
              </g>
            </svg>
          </div>
        ))}
        <i style={{ left: pos + "%" }} />
      </div>
      <label>
        <MoveHorizontal size={17} />
        {t("Move the seam", "Posuň šev")}
        <input
          type="range"
          min="8"
          max="92"
          value={pos}
          onChange={(e) => setPos(+e.target.value)}
        />
      </label>
      <figcaption>
        {aligned
          ? t(
              "Illustration: foreground aligned independently of the bank.",
              "Ilustrácia: popredie zarovnané nezávisle od brehu.",
            )
          : t(
              "Illustration: the far bank lines up, but the foreground railing breaks.",
              "Ilustrácia: vzdialený breh sedí, no zábradlie sa na šve láme.",
            )}
      </figcaption>
    </figure>
  );
}
export function Workbench({ sk }: { sk: boolean }) {
  const copy = sk
    ? [
        "Ktoré body na dvoch snímkach patria k sebe? KRAFT hľadá zodpovedajúce detaily aj pri malom posune kamier.",
        "Ako vyzerá tvár z miesta, kde kamera nestála? Výrazné body tváre určujú, ako sa majú obrazové oblasti deformovať.",
        "Pri posune kamery sa blízke objekty posunú viac než pozadie. Skúmal som, ako hĺbkové vrstvy pomáhajú spájať takéto zábery.",
      ]
    : [
        "Which pixels describe the same detail? KRAFT matches local features across images from closely spaced cameras.",
        "What would a camera between two viewpoints see? We use facial landmarks to guide the warping of image regions.",
        "Move a camera and the foreground shifts faster than the horizon. We studied how layers of depth help stitch these views together.",
      ];
  return (
    <div className="workbench">
      {works.map(({ id, title, paper }, i) => (
        <article id={id} key={id}>
          <div>
            <small>
              0{i + 1} / {publications[paper].year}
            </small>
            <h3>{title}</h3>
            <p>{copy[i]}</p>
            <a href={"./" + id + ".html"}>
              {sk ? "Prípadová štúdia" : "Case study"}{" "}
              <ArrowUpRight size={17} />
            </a>
            <a href={publications[paper].url}>{sk ? "Článok" : "Paper"} ↗</a>
          </div>
          <Experiment index={i} sk={sk} />
        </article>
      ))}
    </div>
  );
}
