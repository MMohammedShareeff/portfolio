import { Button } from "./Button";

/** A page whose list has nothing in it yet. No menu leads here, but an old link might. */
export function Empty({ text, href, action }: { text: string; href: string; action: string }) {
  return (
    <div className="wrap flex flex-col items-start gap-6 py-22">
      <p className="text-lead">{text}</p>
      <Button href={href} page variant="solid">
        {action}
      </Button>
    </div>
  );
}
