import { Injectable } from '@nestjs/common';
import { StatsService } from '../stats/stats.service';

@Injectable()
export class AssistantService {
  constructor(private stats: StatsService) {}

  async ask(question: string) {
    const q = String(question || '').slice(0, 300);
    const data = await this.stats.getStats();
    const key = process.env.ANTHROPIC_API_KEY;

    if (key) {
      try {
        return { answer: await this.askClaude(key, q, data), source: 'claude' };
      } catch {
        // en cas de problème avec l API, on retombe sur la réponse locale
      }
    }
    return { answer: this.localAnswer(q, data), source: 'local' };
  }

  private async askClaude(key: string, question: string, data: any): Promise<string> {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
        max_tokens: 500,
        system: `Tu es l assistant du portail des communautés tech de Lomé (Institut français du Togo). Réponds en français, en 4 phrases maximum, uniquement à partir des données JSON fournies. Si une information manque, dis-le. Propose au besoin une action concrète.`,
        messages: [
          { role: 'user', content: 'Données : ' + JSON.stringify(data) + ' Question : ' + question },
        ],
      }),
    });
    if (!res.ok) throw new Error('Erreur API');
    const json: any = await res.json();
    const text = json.content?.[0]?.text;
    if (!text) throw new Error('Réponse vide');
    return text;
  }

  private localAnswer(question: string, d: any): string {
    const q = question.toLowerCase();
    const t = d.totals;
    const sorted = [...d.communities].sort((a: any, b: any) => b.events - a.events);
    const top = sorted[0];
    const quiet = sorted[sorted.length - 1];
    const next = d.upcoming[0];

    if (q.includes('jeune') || q.includes('impact')) {
      return `Le réseau a touché ${t.youth} jeune(s) à travers ${t.events} événement(s).` +
        (top ? ` ${top.name} y contribue à hauteur de ${top.youth} jeune(s).` : '');
    }
    if (q.includes('prochain') || q.includes('agenda') || q.includes('venir')) {
      return next
        ? `Le prochain événement est « ${next.title} » (${next.community}), le ${new Date(next.startsAt).toLocaleDateString('fr-FR')} à ${next.location}.`
        : 'Aucun événement à venir n est programmé. Pensez à en planifier un avec une communauté partenaire.';
    }
    if (q.includes('active') || q.includes('communaut')) {
      return top
        ? `${top.name} est la plus active avec ${top.events} événement(s) et ${top.registrations} participant(s). Le réseau compte ${t.communities} communauté(s).`
        : 'Aucune communauté n est encore enregistrée.';
    }
    if (q.includes('présence') || q.includes('presence') || q.includes('participant')) {
      return t.registrations
        ? `${t.participants} participant(s) unique(s), ${t.registrations} inscription(s) et un taux de présence de ${t.attendanceRate} %.`
        : 'Aucune inscription n est encore enregistrée.';
    }
    if (q.includes('convention')) {
      return `Le réseau compte ${t.conventionsActive} convention(s) active(s).`;
    }
    if (q.includes('conseil') || q.includes('suggest') || q.includes('idée') || q.includes('mois')) {
      if (!next) return 'Aucun événement n est programmé : proposez une date à une communauté partenaire.';
      if (t.registrations && t.attendanceRate < 60) {
        return `Le taux de présence est de ${t.attendanceRate} %. Envoyez un rappel aux inscrits avant « ${next.title} ».`;
      }
      return quiet && quiet !== top
        ? `Proposez un événement à ${quiet.name}, la communauté la moins active, pour équilibrer le réseau.`
        : 'Continuez sur cette lancée et publiez les comptes rendus pour documenter l impact.';
    }
    return `Le réseau compte ${t.communities} communauté(s), ${t.events} événement(s), ${t.participants} participant(s) et ${t.youth} jeune(s) touché(s).`;
  }
}