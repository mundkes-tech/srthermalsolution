"use client";

/** A row of radio buttons that look like plain tabs. */
export function Choice({
  legend, name, options, value, onChange, hideLegend = false,
}: {
  legend: string;
  name: string;
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  hideLegend?: boolean;
}) {
  return (
    <fieldset>
      <legend className={hideLegend ? "sr-only" : "mb-3 text-lg font-bold"}>{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.id}
            className="relative flex min-h-12 cursor-pointer items-center border-2 border-muted px-4 font-semibold hover:border-blue has-checked:border-blue has-checked:bg-blue has-checked:text-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-blue"
          >
            <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="absolute inset-0 cursor-pointer opacity-0" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
