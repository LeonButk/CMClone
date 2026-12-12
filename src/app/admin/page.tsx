import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatPrice } from "@/lib/format";
import type { AdminUser, Listing, PurchaseRequest, WantedCard, WantedOffer } from "@/lib/types";
import { unbanUser } from "@/app/actions/admin";
import { AdminDeleteButton, BanForm, InviteCodeBox } from "./admin-forms";

export const metadata = { title: "Admin" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

const TABS = [
  { key: "overview", label: "Übersicht" },
  { key: "users", label: "Nutzer" },
  { key: "activity", label: "Aktivität" },
  { key: "content", label: "Inhalte" },
] as const;

const STATUS: Record<PurchaseRequest["status"], { label: string; cls: string }> = {
  pending: { label: "Offen", cls: "chip bg-warn-soft text-warn" },
  accepted: { label: "Angenommen", cls: "chip bg-ok-soft text-ok" },
  declined: { label: "Abgelehnt", cls: "chip bg-alert-soft text-alert" },
  cancelled: { label: "Zurückgezogen", cls: "chip bg-soft text-muted" },
};

const dateTime = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" })
    : "–";

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const sp = await searchParams;
  const tab = TABS.some((t) => t.key === one(sp.tab)) ? one(sp.tab) : "overview";
  const userFilter = one(sp.user).toLowerCase();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Admin</h1>
        <p className="page-intro">Nur für dich sichtbar. Hier siehst du alles, was auf Flex Binder passiert.</p>
      </div>

      <nav className="flex flex-wrap gap-1">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin?tab=${t.key}`}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              tab === t.key ? "bg-action-soft text-action" : "text-muted hover:bg-soft hover:text-ink"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {userFilter && (
        <p className="text-sm text-muted">
          Gefiltert auf <b>@{userFilter}</b>.{" "}
          <Link href={`/admin?tab=${tab}`} className="link">Filter entfernen</Link>
        </p>
      )}

      {tab === "overview" && <Overview />}
      {tab === "users" && <Users />}
      {tab === "activity" && <Activity user={userFilter} status={one(sp.status)} />}
      {tab === "content" && <Content user={userFilter} q={one(sp.q)} />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Übersicht                                                            */
/* ------------------------------------------------------------------ */

async function Overview() {
  const supabase = await createClient();
  const count = async (table: string, status?: string) => {
    let q = supabase.from(table).select("*", { count: "exact", head: true });
    if (status) q = q.eq("status", status);
    const { count } = await q;
    return count ?? 0;
  };

  const [users, bans, cards, wanted, openReq, openOff, accReq, accOff, code] = await Promise.all([
    count("profiles"),
    count("user_bans"),
    count("listings", "active"),
    count("wanted_cards", "active"),
    count("purchase_requests", "pending"),
    count("wanted_offers", "pending"),
    count("purchase_requests", "accepted"),
    count("wanted_offers", "accepted"),
    supabase.rpc("admin_get_invite_code").then((r) => (r.data as string | null) ?? null),
  ]);

  const stats = [
    { label: "Mitglieder", value: users, sub: bans ? `${bans} gesperrt` : "keiner gesperrt", href: "/admin?tab=users" },
    { label: "Karten ausgestellt", value: cards, href: "/admin?tab=content" },
    { label: "Aktive Suchen", value: wanted, href: "/admin?tab=content" },
    { label: "Offene Anfragen", value: openReq, href: "/admin?tab=activity&status=pending" },
    { label: "Offene Angebote", value: openOff, href: "/admin?tab=activity&status=pending" },
    { label: "Angenommen (30 Tage)", value: accReq + accOff, href: "/admin?tab=activity&status=accepted" },
  ];

  return (
    <div className="space-y-6">
      <dl className="grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card flex flex-col-reverse justify-end p-4 transition-colors hover:border-action">
            <dt className="text-sm text-muted">
              {s.label}
              {s.sub && <span className="block text-xs text-faint">{s.sub}</span>}
            </dt>
            <dd className="text-2xl font-bold tabular-nums">{s.value}</dd>
          </Link>
        ))}
      </dl>

      <section className="card max-w-3xl p-5">
        <h2 className="mb-3 text-base font-bold">Einladungscode</h2>
        <InviteCodeBox code={code} />
      </section>

      <p className="text-xs text-muted">
        Erledigte Anfragen und Angebote werden nach 30 Tagen automatisch gelöscht. Ältere Vorgänge sind hier
        daher nicht mehr sichtbar.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Nutzer                                                               */
/* ------------------------------------------------------------------ */

async function Users() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_list_users");
  if (error) return <ErrorBox message={error.message} />;
  const users = (data ?? []) as AdminUser[];

  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="border-b border-line bg-soft text-left text-xs text-muted">
          <tr>
            <th className="px-4 py-3">Nutzer</th>
            <th className="px-4 py-3">Dabei seit / letzter Login</th>
            <th className="px-4 py-3 text-center">Karten</th>
            <th className="px-4 py-3 text-center">Suchen</th>
            <th className="px-4 py-3 text-center">Anfr. / Angeb.</th>
            <th className="px-4 py-3">Aktionen</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {users.map((u) => (
            <tr key={u.id} className={u.banned_at ? "text-muted" : ""}>
              <td className="px-4 py-3">
                <Link href={`/u/${u.username}`} className="font-medium hover:underline">
                  @{u.username}
                </Link>
                {u.is_admin && (
                  <span className="ml-2 text-xs text-muted">(Admin)</span>
                )}
                <p className="text-xs text-muted">{u.email}</p>
                {u.banned_at && (
                  <p className="text-xs font-medium text-alert">
                    Gesperrt seit {formatDate(u.banned_at)}
                    {u.ban_reason ? ` – ${u.ban_reason}` : ""}
                  </p>
                )}
              </td>
              <td className="px-4 py-3 text-xs text-muted">
                {formatDate(u.created_at)}
                <br />
                {dateTime(u.last_sign_in_at)}
              </td>
              <td className="px-4 py-3 text-center">{u.cards}</td>
              <td className="px-4 py-3 text-center">{u.wanted}</td>
              <td className="px-4 py-3 text-center">
                {u.requests} / {u.offers}
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap items-center gap-3">
                  <Link href={`/admin?tab=activity&user=${u.username}`} className="link text-xs">
                    Aktivität
                  </Link>
                  <Link href={`/admin?tab=content&user=${u.username}`} className="link text-xs">
                    Inhalte
                  </Link>
                  {u.is_admin ? null : u.banned_at ? (
                    <form action={unbanUser}>
                      <input type="hidden" name="user_id" value={u.id} />
                      <button className="btn-secondary !px-3 !py-1 text-xs">
                        Entsperren
                      </button>
                    </form>
                  ) : (
                    <BanForm userId={u.id} username={u.username} />
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Aktivität: alle Anfragen und Angebote                                */
/* ------------------------------------------------------------------ */

type Mini = { username: string } | null;
type ReqRow = PurchaseRequest & {
  listing: Pick<Listing, "id" | "card_name" | "card_code" | "price"> & { seller: Mini };
  trade: Pick<Listing, "id" | "card_name"> | null;
  buyer: Mini;
};
type OffRow = WantedOffer & {
  wanted: Pick<WantedCard, "id" | "card_name" | "card_code" | "max_value"> & { user: Mini };
  offerer: Mini;
};

async function Activity({ user, status }: { user: string; status: string }) {
  const supabase = await createClient();
  const validStatus = Object.keys(STATUS).includes(status) ? status : "";

  let reqQ = supabase
    .from("purchase_requests")
    .select(
      "*, listing:listings!listing_id!inner(id, card_name, card_code, price, seller:profiles(username)), trade:listings!trade_listing_id(id, card_name), buyer:profiles(username)",
    )
    .order("created_at", { ascending: false })
    .limit(500);
  let offQ = supabase
    .from("wanted_offers")
    .select(
      "*, wanted:wanted_cards!inner(id, card_name, card_code, max_value, user:profiles(username)), offerer:profiles(username)",
    )
    .order("created_at", { ascending: false })
    .limit(500);
  if (validStatus) {
    reqQ = reqQ.eq("status", validStatus);
    offQ = offQ.eq("status", validStatus);
  }
  const [{ data: reqData, error: e1 }, { data: offData, error: e2 }] = await Promise.all([reqQ, offQ]);
  if (e1 || e2) return <ErrorBox message={(e1 ?? e2)!.message} />;

  const rows = [
    ...((reqData ?? []) as ReqRow[]).map((r) => ({
      key: `r${r.id}`,
      kind: (r.is_trade ? "Tausch" : "Anfrage") as "Anfrage" | "Tausch" | "Angebot",
      href: `/card/${r.listing.id}`,
      card: r.listing.card_name,
      code: r.listing.card_code,
      from: r.buyer?.username ?? "?",
      to: r.listing.seller?.username ?? "?",
      quantity: r.quantity,
      value: r.is_trade
        ? `gegen ${r.trade_quantity}× ${r.trade?.card_name ?? "(gelöschte Karte)"}`
        : r.offered_price != null
          ? `Vorschlag ${formatPrice(r.offered_price)}`
          : r.listing.price != null
            ? formatPrice(r.listing.price)
            : "–",
      message: r.message,
      status: r.status,
      created_at: r.created_at,
      updated_at: r.updated_at,
    })),
    ...((offData ?? []) as OffRow[]).map((o) => ({
      key: `o${o.id}`,
      kind: "Angebot" as "Anfrage" | "Tausch" | "Angebot",
      href: `/wanted/${o.wanted.id}`,
      card: o.wanted.card_name,
      code: o.wanted.card_code,
      from: o.offerer?.username ?? "?",
      to: o.wanted.user?.username ?? "?",
      quantity: o.quantity,
      value: o.offered_value != null ? formatPrice(o.offered_value) : "–",
      message: o.message,
      status: o.status,
      created_at: o.created_at,
      updated_at: o.updated_at,
    })),
  ]
    .filter((r) => !user || r.from.toLowerCase() === user || r.to.toLowerCase() === user)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  const filterHref = (s: string) =>
    `/admin?tab=activity${s ? `&status=${s}` : ""}${user ? `&user=${encodeURIComponent(user)}` : ""}`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1 text-sm">
        {[{ key: "", label: "Alle" }, ...Object.entries(STATUS).map(([key, v]) => ({ key, label: v.label }))].map((f) => (
          <Link
            key={f.key}
            href={filterHref(f.key)}
            aria-current={validStatus === f.key ? "true" : undefined}
            className={`rounded-lg px-3 py-1.5 font-medium ${validStatus === f.key ? "bg-action-soft text-action" : "text-muted hover:bg-soft hover:text-ink"}`}
          >
            {f.label}
          </Link>
        ))}
        <span className="ml-auto self-center text-xs text-muted">{rows.length} Einträge</span>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-muted">Keine Einträge.</p>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-line bg-soft text-left text-xs text-muted">
              <tr>
                <th className="px-4 py-3">Art</th>
                <th className="px-4 py-3">Karte</th>
                <th className="px-4 py-3">Von, an</th>
                <th className="px-4 py-3">Wert</th>
                <th className="px-4 py-3">Nachricht</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Erstellt / geändert</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.key} className="align-top">
                  <td className="px-4 py-3">
                    {r.kind}
                  </td>
                  <td className="px-4 py-3">
                    <Link href={r.href} className="font-medium hover:underline">
                      {r.quantity}× {r.card}
                    </Link>
                    {r.code && <p className="text-xs text-muted">{r.code}</p>}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <Link href={`/admin?tab=activity&user=${r.from}`} className="hover:underline">@{r.from}</Link>
                    <br />
                    <Link href={`/admin?tab=activity&user=${r.to}`} className="hover:underline">@{r.to}</Link>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{r.value}</td>
                  <td className="max-w-xs px-4 py-3 text-ink">{r.message ?? <span className="text-faint">–</span>}</td>
                  <td className="px-4 py-3">
                    <span className={STATUS[r.status].cls}>
                      {STATUS[r.status].label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap text-muted">
                    {dateTime(r.created_at)}
                    <br />
                    {dateTime(r.updated_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Inhalte: alle Karten und Suchen, mit Löschen                         */
/* ------------------------------------------------------------------ */

type ContentRow = {
  id: number;
  card_name: string;
  card_code: string | null;
  comment: string | null;
  status: string;
  created_at: string;
  owner: Mini;
};

async function Content({ user, q }: { user: string; q: string }) {
  const supabase = await createClient();
  const term = q.replace(/[,()*%\\"']/g, " ").trim();

  let ownerId: string | null = null;
  if (user) {
    const { data } = await supabase.from("profiles").select("id").ilike("username", user.replace(/[%_\\]/g, "\\$&")).maybeSingle();
    ownerId = data?.id ?? "00000000-0000-0000-0000-000000000000";
  }

  let cardsQ = supabase
    .from("listings")
    .select("id, card_name, card_code, comment, status, created_at, owner:profiles(username)")
    .order("created_at", { ascending: false })
    .limit(200);
  let wantedQ = supabase
    .from("wanted_cards")
    .select("id, card_name, card_code, comment, status, created_at, owner:profiles(username)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (ownerId) {
    cardsQ = cardsQ.eq("seller_id", ownerId);
    wantedQ = wantedQ.eq("user_id", ownerId);
  }
  if (term) {
    const f = `card_name.ilike.%${term}%,card_code.ilike.%${term}%,comment.ilike.%${term}%`;
    cardsQ = cardsQ.or(f);
    wantedQ = wantedQ.or(f);
  }
  const [{ data: cards }, { data: wanted }] = await Promise.all([cardsQ, wantedQ]);

  return (
    <div className="space-y-6">
      <form action="/admin" className="flex gap-2">
        <input type="hidden" name="tab" value="content" />
        {user && <input type="hidden" name="user" value={user} />}
        <input name="q" defaultValue={q} placeholder="Name, Code oder Kommentar durchsuchen" className="input max-w-md" />
        <button className="btn-secondary">Suchen</button>
      </form>
      <ContentTable title="Karten in Bindern" kind="card" rows={(cards ?? []) as unknown as ContentRow[]} />
      <ContentTable title="Suchen" kind="wanted" rows={(wanted ?? []) as unknown as ContentRow[]} />
    </div>
  );
}

function ContentTable({ title, kind, rows }: { title: string; kind: "card" | "wanted"; rows: ContentRow[] }) {
  return (
    <section>
      <h2 className="mb-2 text-base font-bold">
        {title} ({rows.length})
      </h2>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">Keine Einträge.</p>
      ) : (
        <div className="card divide-y divide-line">
          {rows.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5 text-sm">
              <div className="min-w-0 flex-1">
                <Link href={kind === "card" ? `/card/${r.id}` : `/wanted/${r.id}`} className="font-medium hover:underline">
                  {r.card_name}
                </Link>
                {r.card_code && <span className="ml-2 text-xs text-muted">{r.card_code}</span>}
                <span className="ml-2 text-xs text-muted">
                  @{r.owner?.username}, {formatDate(r.created_at)}, {r.status === "active" ? "aktiv" : r.status === "sold" ? "vergeben" : r.status === "found" ? "gefunden" : r.status}
                </span>
                {r.comment && <p className="truncate text-xs text-muted">„{r.comment}“</p>}
              </div>
              <AdminDeleteButton id={r.id} kind={kind} name={r.card_name} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <p role="alert" className="text-sm text-alert">
      Fehler: {message}. Wurde das aktuelle Datenbank-Schema in Supabase ausgeführt?
    </p>
  );
}
