create table if not exists public.portfolio_content (
  id integer primary key check (id = 1),
  content jsonb not null
);

alter table public.portfolio_content enable row level security;

revoke all on table public.portfolio_content from public, anon, authenticated;
grant select on table public.portfolio_content to anon, authenticated;
grant update (content) on table public.portfolio_content to authenticated;

drop policy if exists portfolio_content_public_read on public.portfolio_content;
create policy portfolio_content_public_read
  on public.portfolio_content
  for select
  to anon, authenticated
  using (id = 1);

drop policy if exists portfolio_content_admin_update on public.portfolio_content;
create policy portfolio_content_admin_update
  on public.portfolio_content
  for update
  to authenticated
  using ((select lower(auth.jwt() ->> 'email')) = 'isaksherefedin@gmail.com')
  with check ((select lower(auth.jwt() ->> 'email')) = 'isaksherefedin@gmail.com');

insert into public.portfolio_content (id, content)
values (
  1,
  $portfolio$
  {
    "profile": {
      "name": "Isak Sherefedin",
      "role_label": "FULL-STACK DEVELOPER",
      "availability": "OPEN TO OPPORTUNITIES",
      "page_description": "Isak Sherefedin is a professional full-stack developer building thoughtful digital products from idea to launch.",
      "hero_title_start": "I build digital",
      "hero_title_middle": "experiences that",
      "hero_title_highlight": "move things forward.",
      "hero_intro": "I’m Isak Sherefedin — a professional full-stack developer turning complex ideas into thoughtful, reliable products for the web.",
      "primary_action": "Explore my approach",
      "hero_footnote": "From first sketch to final deploy.",
      "pillars": [
        "THOUGHTFUL BY DESIGN",
        "BUILT TO SCALE",
        "MADE FOR PEOPLE"
      ]
    },
    "about": {
      "title_start": "Good software",
      "title_middle": "should feel",
      "title_highlight": "effortless.",
      "lead": "The best digital products make hard things feel simple.",
      "paragraphs": [
        "I work across the full stack to bring that feeling to life — shaping intuitive interfaces, building dependable systems, and connecting the details into one seamless experience.",
        "Curious by nature and thoughtful in my craft, I care about how a product works just as much as how it feels to use."
      ]
    },
    "expertise": {
      "title_start": "End-to-end thinking.",
      "title_highlight": "Detail-led delivery.",
      "description": "One connected process, from the first conversation to the first real user.",
      "services": [
        {
          "icon": "⌘",
          "title": "Frontend engineering",
          "description": "Responsive, accessible interfaces with considered interactions and a strong eye for the details people notice.",
          "tags": ["Responsive UI", "Accessibility", "Interaction design"]
        },
        {
          "icon": "▤",
          "title": "Backend & APIs",
          "description": "Well-structured application logic, useful APIs, and data models designed to support real product needs.",
          "tags": ["API design", "Data modeling", "Integrations"]
        },
        {
          "icon": "</>",
          "title": "Product delivery",
          "description": "A practical, collaborative approach to taking an idea through implementation, testing, and launch.",
          "tags": ["Problem solving", "Testing", "Deployment"]
        }
      ]
    },
    "projects": {
      "title_start": "Ideas, meet",
      "title_highlight": "execution.",
      "subtitle": "A few kinds of products I love bringing to life.",
      "samples": [
        {
          "title": "Commerce, made human.",
          "description": "A considered storefront experience, from discovery to checkout.",
          "category": "COMMERCE / CONCEPT",
          "tags": ["Product design", "Frontend", "Commerce"]
        },
        {
          "title": "Data with direction.",
          "description": "A clear, useful dashboard that turns information into action.",
          "category": "ANALYTICS / CONCEPT",
          "tags": ["Data visualization", "Full stack"]
        },
        {
          "title": "Workflows that flow.",
          "description": "A focused SaaS workspace built around the way teams actually work.",
          "category": "SAAS / CONCEPT",
          "tags": ["SaaS", "Product thinking", "APIs"]
        }
      ]
    },
    "contact": {
      "email": "isaksherefedin@gmail.com",
      "description": "Have an idea, a product to improve, or a tricky problem to untangle? I’d love to hear what you’re working on.",
      "button": "Start a conversation",
      "footer_line": "Building with intention, always."
    }
  }
  $portfolio$::jsonb
)
on conflict (id) do nothing;

notify pgrst, 'reload schema';
