import { inr, type Project } from '@parao/quote';
import { Button, LogoMark, Menu, MenuItem, MenuSeparator, RowLink } from '@parao/ui';
import { Pencil, Trash2 } from 'lucide-react';

/**
 * One trip as a card. The whole card opens the package; "Make a quote" is the one visible action,
 * and editing or deleting sit in its menu, so a grid of cards is not a grid of buttons.
 */
export default function PackageCard({ project: p, onDelete }: { project: Project; onDelete: (p: Project) => void }) {
  const facts = [p.duration, p.price ? `${inr(p.price)} per person` : null].filter(Boolean).join('  ·  ');
  const name = p.title || 'Untitled package';
  const edit = `/packages/${p.id}/edit`;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-md border border-line bg-surface transition-colors duration-fast hover:border-line-strong">
      <div className="aspect-video overflow-hidden border-b border-line-subtle bg-subtle">
        {p.image ? (
          <img
            className="size-full object-cover transition-transform duration-base ease-standard motion-safe:group-hover:scale-102"
            src={p.image}
            alt=""
            loading="lazy"
          />
        ) : (
          <span className="grid size-full place-items-center">
            <LogoMark size={32} />
          </span>
        )}
      </div>
      <div className="flex flex-1 items-start gap-2 pt-3 pr-2 pb-4 pl-4">
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-text text-md font-semibold">
            <RowLink href={edit}>{name}</RowLink>
          </h2>
          <p className="mt-0.5 text-sm text-fg-subtle tabular-nums">{facts || 'No duration or price yet'}</p>
          <Button href={`/packages/${p.id}/quote`} className="relative z-10 mt-3">
            Make a quote
          </Button>
        </div>
        <Menu label={`More actions for ${name}`}>
          <MenuItem href={edit} icon={<Pencil size={16} aria-hidden="true" />}>
            Edit
          </MenuItem>
          <MenuSeparator />
          <MenuItem tone="danger" onSelect={() => onDelete(p)} icon={<Trash2 size={16} aria-hidden="true" />}>
            Delete
          </MenuItem>
        </Menu>
      </div>
    </article>
  );
}
