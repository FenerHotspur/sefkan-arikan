# Heliums private mellemserver

Holder API-nøglerne skjult, så `helium.html` kan bruge Gemini, ChatGPT og Claude. Uden adgangskoden svarer serveren ikke. Den gemmer ingen samtaler.

## Opsætning i Cloudflare (én gang)

1. Opret en konto på [dash.cloudflare.com](https://dash.cloudflare.com/), og vælg **Workers & Pages**.
2. Opret en Worker ved at importere GitHub-repoet `sefkan-arikan`.
3. Sæt **Root directory** til `worker` og navnet til `helium-stemme`. Deploy-kommandoen er `npx wrangler deploy`.
4. Gå til Workerens **Settings → Variables and Secrets**, og tilføj som type **Secret**:
   - `ACCESS_CODE`: en lang, tilfældig kode på mindst 12 tegn, som du kun bruger her
   - `GEMINI_API_KEY`: fra Google AI Studio
   - `OPENAI_API_KEY`: fra OpenAI (valgfri, giver ChatGPT med live-stemme)
   - `ANTHROPIC_API_KEY`: fra Claude Console (valgfri)
5. Kopiér Workerens adresse, og skriv den sammen med adgangskoden under **Forbindelse** på `helium.html`.

Menunavne kan ændre sig. Én nøgle er nok til at begynde.

## Søgning med Helium (`/discover`)

Sidens søgevindue kan spørge Helium om søgeresultaterne. Siden sender kun spørgsmålet og op til 12 resultater fra sitets eget indeks. Prompten står fast på serveren (`prompts/helium-discovery-prompt.md`): Helium må kun svare ud fra resultaterne, skal henvise med [1], [2] og må aldrig opfinde begivenheder, tider, priser eller billetter. Citater, der ikke peger på et rigtigt resultat, fjernes. `/status` svarer `discover: true`, så siden ved, at serveren kan det. Bruger Gemini eller Claude (ChatGPT bruges kun til live-stemme).

## Vigtigt

- **Sæt et månedligt loft** hos hver AI-udbyder. Et abonnement på ChatGPT, Gemini eller Claude dækker ikke API-forbrug.
- Skriv aldrig nøgler i koden, i et issue eller i en chat. Er en nøgle set af andre, så slet den hos udbyderen, og lav en ny.
- Modelnavne står i `wrangler.toml` og kan skiftes der, når en model bliver udfaset.

## Test

```bash
npm ci && npm test
```
