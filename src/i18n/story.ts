import type { DIALOGUES, DialogueId } from '../shared/story/dialogues.ts'

interface Line {
  fr: string
  en: string
}

// As many lines as there are voices to say them.
type LinesOf<Voices extends readonly unknown[]> = { readonly [Index in keyof Voices]: Line }

export const LINES: { readonly [Id in DialogueId]: LinesOf<(typeof DIALOGUES)[Id]['voices']> } = {
  'keeper-welcome': [
    {
      fr: 'Approche du feu. Ici, Hel ne regarde pas\u00a0: ses yeux glissent sur la racine.',
      en: 'Come near the fire. Hel does not look here: her eyes slide off the root.',
    },
    {
      fr: "Je garde les cendres. C'est tout ce qu'il reste d'une évasion quand elle échoue.",
      en: 'I keep the ashes. They are all that is left of an escape once it fails.',
    },
    {
      fr: "Rapporte-les-moi. J'en ferai des dons, et le prochain à monter partira moins seul.",
      en: 'Bring them to me. I will make gifts of them, and the next to climb will leave less alone.',
    },
  ],
  'smith-welcome': [
    { fr: 'Pose ça là. Non, pas là. Là.', en: 'Put that down there. No, not there. There.' },
    {
      fr: 'De mon vivant, je forgeais pour des rois. Mort, je forge pour des fuyards. Le travail est meilleur\u00a0: vous, vous revenez vous plaindre.',
      en: 'Alive, I forged for kings. Dead, I forge for runaways. Better work: you come back to complain.',
    },
    {
      fr: 'Donne-moi des cendres, et je mettrai sur ta route des armes que les morts ont oubliées.',
      en: 'Give me ashes, and I will put on your way weapons the dead have forgotten.',
    },
  ],
  'ratatoskr-welcome': [
    {
      fr: "Enfin quelqu'un de nouveau\u00a0! Ratatoskr, messager de l'Arbre. Je cours des racines à la cime, et je répète tout.",
      en: 'Someone new at last! Ratatoskr, messenger of the Tree. I run from root to crown, and I repeat everything.',
    },
    {
      fr: 'Cent étages entre toi et le ciel. Dix gardiens. Et tout en haut, la maîtresse des lieux.',
      en: 'A hundred floors between you and the sky. Ten wardens. And at the very top, the lady of the place.',
    },
    { fr: 'Combien en sont sortis\u00a0? Aucun. Mais les paris sont ouverts.', en: 'How many got out? None. But bets are open.' },
    {
      fr: 'Repasse me voir\u00a0: les nouvelles sont gratuites, et parfois vraies.',
      en: 'Come by again: news is free, and sometimes true.',
    },
  ],
  'berserker-1': [
    {
      fr: "Tu tiens cette arme comme on tient une dette. Comment t'appelle-t-on\u00a0?",
      en: 'You hold that weapon the way one holds a debt. What do they call you?',
    },
    {
      fr: "Ulf. J'étais de la flotte du jarl, celle qui n'est pas rentrée.",
      en: "Ulf. I was in the jarl's fleet, the one that never came home.",
    },
    { fr: 'On dit que tu es tombé en brave, au milieu de vingt ennemis.', en: 'They say you fell bravely, among twenty enemies.' },
    {
      fr: "On dit. J'ai un mot à porter là-haut, à ma mère. Après, qu'on me reprenne.",
      en: 'So they say. I have a word to carry up there, to my mother. After that, they can have me back.',
    },
  ],
  'berserker-2': [
    { fr: 'Ulf. Parmi les vingt, il y avait un nom que tu ne dis pas.', en: 'Ulf. Among the twenty, there was a name you do not say.' },
    { fr: 'Kolbein. Mon frère.', en: 'Kolbein. My brother.' },
    { fr: "L'ennemi l'a pris\u00a0?", en: 'Did the enemy take him?' },
    {
      fr: "La fureur m'avait pris, moi. Il a posé la main sur mon épaule pour me ramener au bateau.",
      en: 'The rage had taken me. He put his hand on my shoulder to bring me back to the ship.',
    },
    { fr: "Je ne me suis pas retourné pour voir qui c'était. J'ai frappé.", en: 'I did not turn to see who it was. I struck.' },
  ],
  'berserker-3': [
    {
      fr: "Ma mère croit que l'ennemi a tué ses deux fils. Elle a dû haïr des inconnus toute sa vie.",
      en: 'My mother believes the enemy killed both her sons. She must have hated strangers all her life.',
    },
    { fr: "Et tu veux qu'elle te haïsse, toi\u00a0?", en: 'And you want her to hate you instead?' },
    {
      fr: "Je veux qu'elle sache. Kolbein est mort en venant me chercher. Personne ne le raconte.",
      en: 'I want her to know. Kolbein died coming back for me. Nobody tells it.',
    },
    {
      fr: 'Alors monte. Je te ferai une lame qui ne tremble pas. Pour la voix, débrouille-toi.',
      en: 'Then climb. I will make you a blade that does not shake. Your voice is up to you.',
    },
  ],
  'scout-1': [
    {
      fr: 'Oh, une collègue\u00a0! Je reconnais ces jambes. Tu portais des messages.',
      en: 'Oh, a colleague! I know those legs. You carried messages.',
    },
    {
      fr: "Svala. La plus rapide de la côte. J'ai toujours tout livré, sauf un.",
      en: 'Svala. The fastest on the coast. I delivered everything, always, but for one.',
    },
    { fr: "Un seul\u00a0? Moi, j'en déforme trois par jour.", en: 'Just one? I twist three a day.' },
    {
      fr: 'Le mien disait\u00a0: «\u00a0Fuyez.\u00a0» Il était pour tout un village.',
      en: 'Mine said: "Run." It was for a whole village.',
    },
  ],
  'scout-2': [
    {
      fr: 'La flotte du jarl avait sombré. Les pillards allaient trouver Skarnes sans défense.',
      en: "The jarl's fleet was lost. Raiders were going to find Skarnes undefended.",
    },
    { fr: 'Et toi, tu courais devant eux.', en: 'And you were running ahead of them.' },
    {
      fr: "Deux jours, par le col. La neige est tombée. Je me suis assise une heure, le temps d'y voir.",
      en: 'Two days, over the pass. Snow fell. I sat down for an hour, until I could see.',
    },
    { fr: 'On ne se relève pas de cette heure-là.', en: 'Nobody gets up from that hour.' },
    {
      fr: "Je connais le col. J'aurais dit\u00a0: ne t'assieds pas. Mais personne n'écoute un écureuil.",
      en: 'I know that pass. I would have said: do not sit down. But nobody listens to a squirrel.',
    },
  ],
  'scout-3': [
    {
      fr: "Svala, tu sais que l'hiver est passé, là-haut. Plusieurs fois.",
      en: 'Svala, you know winter is over up there. Many times over.',
    },
    { fr: 'Je sais compter. Ils ont fui, ou ils sont morts, il y a longtemps.', en: 'I can count. They ran, or they died, long ago.' },
    { fr: 'Alors à quoi bon courir\u00a0?', en: 'Then why keep running?' },
    {
      fr: "Un message appartient à ceux qui l'attendent. Tant que je le porte, ce n'est pas fini.",
      en: 'A message belongs to those who wait for it. As long as I carry it, it is not over.',
    },
  ],
  'hunter-1': [
    {
      fr: "Tu regardes toujours la porte avant le feu. Tu attends quelqu'un\u00a0?",
      en: 'You always look at the door before the fire. Are you waiting for someone?',
    },
    {
      fr: "J'espère que non. Torleif, chasseur à Skarnes. J'ai une fille, Runa. Six ans.",
      en: 'I hope not. Torleif, hunter from Skarnes. I have a daughter, Runa. Six years old.',
    },
    { fr: "Et elle n'est pas ici.", en: 'And she is not here.' },
    {
      fr: "Pas que je sache. C'est tout ce que Helheim m'a donné de bon.",
      en: 'Not that I know of. It is the only good thing Helheim gave me.',
    },
  ],
  'hunter-2': [
    {
      fr: 'Les hommes étaient partis avec le jarl. Il restait un arc au village, le mien.',
      en: 'The men had left with the jarl. One bow remained in the village, mine.',
    },
    { fr: "Et l'hiver a été long.", en: 'And winter was long.' },
    {
      fr: "J'ai laissé le dernier pain à Runa, et je lui ai dit\u00a0: je reviens ce soir.",
      en: 'I left the last bread to Runa, and told her: I will be back tonight.',
    },
    {
      fr: "Il y avait un cerf sur le lac gelé. Assez de viande jusqu'au printemps. La glace n'a pas tenu.",
      en: 'There was a stag on the frozen lake. Meat enough until spring. The ice did not hold.',
    },
    {
      fr: "Mange ta part de feu, Torleif. Ce soir n'est pas encore passé.",
      en: 'Have your share of the fire, Torleif. Tonight is not over yet.',
    },
  ],
  'hunter-3': [
    {
      fr: "Je vois passer beaucoup de cendres. Je n'ai jamais vu celles d'une enfant nommée Runa.",
      en: 'Many ashes go through my hands. I never saw those of a child named Runa.',
    },
    { fr: "Ça veut dire qu'elle a vécu\u00a0?", en: 'Does that mean she lived?' },
    {
      fr: "Ça veut dire que je ne sais pas. C'est déjà plus qu'un mensonge.",
      en: 'It means I do not know. That is already more than a lie.',
    },
    {
      fr: "Alors j'irai voir la maison. S'il y a de la fumée au toit, je saurai.",
      en: 'Then I will go and see the house. If there is smoke from the roof, I will know.',
    },
  ],
  'volva-1': [
    {
      fr: 'Je connais ta voix, völva. Des morts la maudissent dans leur sommeil.',
      en: 'I know your voice, völva. Some of the dead curse it in their sleep.',
    },
    { fr: "Ils ont raison. Je suis Yrsa. J'ai béni la flotte du jarl.", en: "They are right. I am Yrsa. I blessed the jarl's fleet." },
    { fr: 'Toutes les prophéties se trompent un jour.', en: 'Every prophecy is wrong some day.' },
    { fr: "La mienne était juste. C'est ce que j'en ai dit qui était faux.", en: 'Mine was right. What I said of it was false.' },
  ],
  'volva-2': [
    {
      fr: "J'avais vu les voiles sous l'eau. Trois cents hommes, les yeux ouverts.",
      en: 'I had seen the sails under water. Three hundred men, their eyes open.',
    },
    { fr: 'Et le jarl voulait une victoire.', en: 'And the jarl wanted a victory.' },
    {
      fr: "Il a posé un bracelet d'or sur la table, et son épée à côté. J'ai pris le bracelet.",
      en: 'He laid a gold ring on the table, and his sword beside it. I took the ring.',
    },
    {
      fr: "J'ai dit\u00a0: «\u00a0Partez, le vent est bon.\u00a0» Il l'était, d'ailleurs.",
      en: 'I said: "Sail, the wind is fair." So it was, at that.',
    },
    {
      fr: "Le bracelet est ici, dans les cendres. Il ne brûle pas. J'ai essayé.",
      en: 'The ring is here, in the ashes. It does not burn. I tried.',
    },
  ],
  'volva-3': [
    {
      fr: 'Que feras-tu, dehors\u00a0? Le jarl est mort. Ses hommes aussi.',
      en: 'What will you do, outside? The jarl is dead. So are his men.',
    },
    {
      fr: "Leurs familles ont chanté que les dieux les avaient trahis. Ce n'étaient pas les dieux.",
      en: 'Their families sang that the gods betrayed them. It was not the gods.',
    },
    {
      fr: 'Je dirai la vraie prophétie, à voix haute, trop tard. Une völva doit au moins cela.',
      en: 'I will speak the true prophecy, out loud, too late. A völva owes at least that.',
    },
    {
      fr: "Alors dis-la d'abord à ceux d'ici, Yrsa. Trois d'entre eux dorment près de ce feu.",
      en: 'Then speak it first to those down here, Yrsa. Three of them sleep by this fire.',
    },
  ],
  'keeper-garm': [
    { fr: "Garm est tombé. J'ai senti les cendres se soulever.", en: 'Garm has fallen. I felt the ashes stir.' },
    { fr: "Une porte s'est ouverte derrière lui. Elle ne se refermera plus.", en: 'A gate opened behind him. It will not close again.' },
    {
      fr: 'Il se relèvera, il est fait pour cela. Vous aussi, on dirait.',
      en: 'He will rise again, he is made for it. So are you all, it seems.',
    },
  ],
  'keeper-first-death': [
    {
      fr: 'Te revoilà. La première mort surprend, la deuxième vexe.',
      en: 'Here you are again. The first death surprises, the second one stings.',
    },
    {
      fr: "Regarde dans ta main\u00a0: ces cendres sont à toi. Rien d'autre ne passe d'une évasion à l'autre.",
      en: 'Look in your hand: these ashes are yours. Nothing else goes from one escape to the next.',
    },
  ],
  'keeper-tenth-death': [
    { fr: "Dix fois. Je les compte, pour que quelqu'un le fasse.", en: 'Ten times. I count them, so that someone does.' },
    {
      fr: "Les autres morts s'arrêtent à une. Ils s'assoient, et ils oublient.",
      en: 'The other dead stop at one. They sit down, and they forget.',
    },
    { fr: "Ne t'assieds pas ailleurs qu'ici.", en: 'Do not sit down anywhere but here.' },
  ],
  'smith-garm': [
    { fr: 'Un poil de Garm sur ta manche. Ne bouge pas.', en: 'A hair of Garm on your sleeve. Hold still.' },
    {
      fr: 'Voilà. Avec ça, je peux tresser une corde qui retiendrait un bateau.',
      en: 'There. With this I can braid a rope that would hold a ship.',
    },
    {
      fr: "Rapporte-m'en d'autres. Et préviens-moi avant, que je t'affûte quelque chose.",
      en: 'Bring me more. And tell me beforehand, so that I can sharpen something for you.',
    },
  ],
  'smith-floor-3': [
    {
      fr: "Troisième étage\u00a0! Tes armes ont donc servi à autre chose qu'à tomber avec toi.",
      en: 'Third floor! So your weapons did more than fall down with you.',
    },
    {
      fr: 'Un conseil\u00a0: à la halte, améliore ce que tu portes avant de courir après du neuf.',
      en: 'A word of advice: at the halt, improve what you wear before running after something new.',
    },
  ],
  'smith-floor-7': [
    { fr: 'Le septième. À cette hauteur, on entend le chien, la nuit.', en: 'The seventh. That high, you can hear the hound at night.' },
    {
      fr: "Écoute le sol plutôt que la bête\u00a0: il s'éclaire là où elle va frapper.",
      en: 'Mind the ground rather than the beast: it lights up where he is about to strike.',
    },
    {
      fr: "Et quand il saigne, il accélère. J'aurais préféré l'inverse.",
      en: 'And when he bleeds, he speeds up. I would rather have it the other way round.',
    },
  ],
  'ratatoskr-garm': [
    {
      fr: "Garm, par terre\u00a0! Je l'ai raconté à l'aigle, au dragon, et à deux champignons.",
      en: 'Garm, on the ground! I told the eagle, the dragon, and two mushrooms.',
    },
    { fr: "L'aigle dit que c'était un petit chien. L'aigle est jaloux.", en: 'The eagle says he was a small dog. The eagle is jealous.' },
    {
      fr: 'Plus haut, il y a un pont, et une géante qui demande leur nom aux passants. Prépare le tien.',
      en: 'Higher up there is a bridge, and a giantess who asks passers-by for their name. Have yours ready.',
    },
  ],
  'ratatoskr-floor-5': [
    { fr: "Cinquième étage\u00a0! La moitié du chemin jusqu'au chien.", en: 'Fifth floor! Halfway to the hound.' },
    {
      fr: "Tu sais ce qu'on dit de Garm\u00a0? Que son poitrail est rouge parce qu'il ne se lave jamais.",
      en: 'You know what they say of Garm? That his chest is red because he never washes.',
    },
    { fr: "C'est moi qui le dis.", en: 'I am the one who says it.' },
  ],
  'ratatoskr-four': [
    {
      fr: 'Un guerrier, une messagère, un chasseur, une völva. Quatre évasions sous la même racine\u00a0!',
      en: 'A warrior, a messenger, a hunter, a völva. Four escapes under the same root!',
    },
    {
      fr: 'Et tu sais le plus drôle\u00a0? Vous êtes tous morts le même hiver.',
      en: 'And do you know the funniest part? You all died in the same winter.',
    },
    { fr: 'Je dis «\u00a0drôle\u00a0». Je peux chercher un autre mot.', en: 'I say "funny". I can look for another word.' },
  ],
  'ratatoskr-fifth-death': [
    { fr: "Cinq morts\u00a0! J'avais parié sur quatre.", en: 'Five deaths! I had bet on four.' },
    { fr: "Ne le prends pas mal. J'ai remis ma noisette sur toi.", en: 'No offence. I put my hazelnut back on you.' },
  ],
  'hel-first-death': [
    { fr: "Tiens. Quelqu'un court dans mes couloirs.", en: 'Well. Someone is running in my halls.' },
    {
      fr: "On ne s'évade pas de chez moi. On s'y perd un moment, puis on revient à sa place.",
      en: "No one escapes from my home. One gets lost for a while, then goes back to one's place.",
    },
    { fr: 'La tienne est encore tiède.', en: 'Yours is still warm.' },
  ],
  'hel-first-surrender': [
    { fr: 'Tu renonces\u00a0? Voilà enfin une conversation raisonnable.', en: 'You give up? At last, a sensible conversation.' },
    {
      fr: "Reste au calme. L'éternité passe vite quand on ne la compte pas.",
      en: 'Stay quiet. Eternity goes by quickly when no one counts it.',
    },
  ],
  'hel-surrender-again': [
    {
      fr: "Encore un abandon. Même mes morts les plus vieux finissent ce qu'ils commencent.",
      en: 'Giving up again. Even my oldest dead finish what they begin.',
    },
    { fr: "Je pourrais t'offrir une chaise.", en: 'I could offer you a chair.' },
  ],
  'hel-after-garm': [
    { fr: 'Tu as couché mon chien, et te revoilà pourtant.', en: 'You laid my hound low, and yet here you are again.' },
    { fr: "Vois-tu, Garm n'est pas le verrou. Il n'est que la sonnette.", en: 'You see, Garm is not the lock. He is only the doorbell.' },
    { fr: "Mais je t'ai entendu frapper, cette fois.", en: 'But this time, I heard you knock.' },
  ],
  'hel-garm': [
    {
      fr: "Garm t'a trouvé. Il est si fier quand il rapporte quelque chose.",
      en: 'Garm found you. He is so proud when he brings something back.',
    },
    { fr: "Je lui ai donné un os. L'un des tiens, je crois.", en: 'I gave him a bone. One of yours, I believe.' },
  ],
  'hel-garm-again': [
    { fr: "Encore Garm. Il commence à t'attendre à l'heure des repas.", en: 'Garm again. He is starting to expect you at mealtimes.' },
    { fr: 'Cesse donc, tu le rends gourmand.', en: 'Do stop, you are making him greedy.' },
  ],
  'hel-floor-1': [
    { fr: "Le premier étage. Tu n'as même pas eu le temps de me manquer.", en: 'The first floor. I did not even have time to miss you.' },
    {
      fr: "Il en reste quatre-vingt-dix-neuf. Je dis cela pour t'aider à renoncer.",
      en: 'There are ninety-nine more. I only say so to help you give up.',
    },
  ],
  'hel-floor-5': [
    { fr: 'Cinq étages, et le sol pour finir. Une belle promenade.', en: 'Five floors, and the ground to end with. A pleasant walk.' },
    { fr: 'De là-haut, as-tu vu quelque chose qui vaille la peine\u00a0?', en: 'From up there, did you see anything worth the trouble?' },
  ],
  'hel-floor-9': [
    {
      fr: "Le neuvième étage. Tu entendais Garm respirer derrière le mur, n'est-ce pas\u00a0?",
      en: 'The ninth floor. You could hear Garm breathing behind the wall, could you not?',
    },
    { fr: "Lui aussi t'entendait. Il a été très déçu.", en: 'He could hear you too. He was very disappointed.' },
  ],
  'hel-rusher': [
    {
      fr: 'Ces pillards ne savaient déjà pas se battre de leur vivant. Ils viennent seulement en nombre.',
      en: 'Those raiders could not fight when they were alive. They merely come in numbers.',
    },
    { fr: 'Tu devrais essayer de ne pas les laisser faire cercle.', en: 'You might try not to let them surround you.' },
  ],
  'hel-shooter': [
    {
      fr: "Un carreau dans le dos. Mes tireurs n'ont pas d'honneur, je les ai choisis pour cela.",
      en: 'A bolt in the back. My shooters have no honour, which is why I chose them.',
    },
    {
      fr: 'Ils visent en ligne droite, pourtant. Les vivants auraient fait un pas de côté.',
      en: 'They do aim in a straight line. The living would have stepped aside.',
    },
  ],
  'hel-brute': [
    {
      fr: "La brute t'a chargé. On la voit venir, on l'entend venir, et tu étais là.",
      en: 'The brute charged. One sees it coming, one hears it coming, and there you were.',
    },
    { fr: "J'admire ta constance.", en: 'I admire your constancy.' },
  ],
  'hel-rusher-again': [
    {
      fr: "Toujours les assaillants. Ils parlent de toi comme d'un vieil ami.",
      en: 'The rushers, as ever. They speak of you like an old friend.',
    },
    { fr: "Ils n'en avaient pas, avant.", en: 'They had none, before.' },
  ],
  'hel-shooter-again': [
    { fr: 'Mes tireurs ont gravé ton visage sur leur cible.', en: 'My shooters have carved your face on their target.' },
    { fr: 'Il est assez ressemblant. Il y a surtout beaucoup de trous.', en: 'It is quite a likeness. Mostly, it has many holes.' },
  ],
  'hel-brute-again': [
    { fr: 'Les brutes ne retiennent aucun nom. Elles ont retenu le tien.', en: 'Brutes remember no names. They remember yours.' },
    {
      fr: 'Elles le crient en chargeant. Tu ne leur laisses jamais finir la dernière syllabe.',
      en: 'They shout it as they charge. You never let them finish the last syllable.',
    },
  ],
  'hel-10-deaths': [
    { fr: "Dix morts. La plupart des gens s'en contentent d'une.", en: 'Ten deaths. Most people are content with one.' },
    {
      fr: 'Je commence à croire que tu ne le fais pas par distraction.',
      en: 'I am starting to believe you are not doing it absent-mindedly.',
    },
  ],
  'hel-25-deaths': [
    {
      fr: "Vingt-cinq. J'ai demandé qui te relevait. Personne n'a répondu.",
      en: 'Twenty-five. I asked who keeps raising you. No one answered.',
    },
    { fr: 'Il y a donc, sous une racine, un endroit que je ne vois pas.', en: 'So there is, under some root, a place I cannot see.' },
    { fr: 'Profites-en. Je finis toujours par regarder partout.', en: 'Enjoy it. In the end, I always look everywhere.' },
  ],
  'hel-50-deaths': [
    {
      fr: "Cinquante fois. On m'a donné ce royaume, sais-tu\u00a0? Je ne l'ai pas choisi non plus.",
      en: 'Fifty times. I was given this realm, you know. I did not choose it either.',
    },
    { fr: "Personne n'avait jamais voulu en sortir aussi fort.", en: 'No one ever wanted to leave it so badly.' },
    { fr: 'Reviens. Je veux dire\u00a0: renonce.', en: 'Come back. I mean: give up.' },
  ],
  'berserker-end': [
    {
      fr: "Tu m'as vaincue, Ulf. Prends la porte. Ta mère n'est plus là-haut depuis longtemps.",
      en: 'You have beaten me, Ulf. Take the door. Your mother has long been gone from up there.',
    },
    { fr: 'Je sais. Il reste sa pierre, et celle de Kolbein.', en: "I know. Her stone is left, and Kolbein's." },
    { fr: 'Et que diras-tu à des pierres\u00a0?', en: 'And what will you say to stones?' },
    {
      fr: "Que son frère l'a tué. Que Kolbein était venu le chercher, et qu'il n'a pas eu peur.",
      en: 'That his brother killed him. That Kolbein had come back for him, and was not afraid.',
    },
    {
      fr: "Je le graverai. Ma main ne tremblera pas\u00a0: c'est la seule chose que je lui demande encore.",
      en: 'I will carve it. My hand will not shake: it is the last thing I ask of it.',
    },
  ],
  'scout-end': [
    {
      fr: "Tu cours encore, Svala. Il n'y a plus personne pour recevoir ton message.",
      en: 'Still running, Svala. No one is left to receive your message.',
    },
    { fr: "Vous n'en savez rien. Vous ne regardez que vers le bas.", en: 'You cannot know. You only ever look down.' },
    { fr: "Le col est sous la neige. Tu pourrais t'asseoir.", en: 'The pass is under snow. You could sit down.' },
    { fr: "Une fois m'a suffi.", en: 'Once was enough.' },
    {
      fr: "Je descendrai jusqu'à Skarnes, je frapperai à la première porte, et je dirai\u00a0: me voilà.",
      en: 'I will go down to Skarnes, knock on the first door, and say: here I am.',
    },
  ],
  'hunter-end': [
    { fr: 'Va, Torleif. Je ne te dirai pas ce que tu trouveras.', en: 'Go, Torleif. I will not tell you what you will find.' },
    { fr: 'Vous le savez, pourtant.', en: 'You do know, though.' },
    {
      fr: "Je sais qui est chez moi. Je t'ai laissé remarquer qui n'y était pas.",
      en: 'I know who is in my home. I let you notice who was not.',
    },
    {
      fr: "Il y a une maison au bord du lac. D'autres gens y vivent. Ils ont les yeux de Runa.",
      en: "There is a house by the lake. Other people live there. They have Runa's eyes.",
    },
    {
      fr: 'Et de la fumée au toit. Je suis en retard, ma fille, mais je suis rentré.',
      en: 'And smoke from the roof. I am late, my girl, but I am home.',
    },
  ],
  'volva-end': [
    { fr: 'Avais-tu vu cela aussi, Yrsa\u00a0? Moi, à genoux\u00a0?', en: 'Had you seen this too, Yrsa? Me, on my knees?' },
    { fr: "Oui. Et cette fois, je l'ai dit à tout le monde avant de partir.", en: 'Yes. And this time, I told everyone before I left.' },
    { fr: 'On ne te pardonnera pas.', en: 'You will not be forgiven.' },
    {
      fr: 'Je ne vais pas chercher un pardon. Je vais rendre un bracelet, et dire trois cents noms.',
      en: 'I am not going for forgiveness. I am going to give back a ring, and speak three hundred names.',
    },
    {
      fr: 'Le vent est mauvais. Partez quand même\u00a0: voilà une vraie prophétie.',
      en: 'The wind is foul. Sail all the same: there is a true prophecy.',
    },
  ],
  'true-end': [
    {
      fr: "Quatre morts d'un même hiver, d'un même mensonge. Et vous voilà tous les quatre dehors.",
      en: 'Four dead of one winter, of one lie. And now all four of you stand outside.',
    },
    {
      fr: "J'ai menti, et la flotte est partie. Je le dis devant ceux que cela a tués.",
      en: 'I lied, and the fleet sailed. I say so before those it killed.',
    },
    {
      fr: "J'étais sur un de ces bateaux. Kolbein aussi. Continue, völva, je t'écoute.",
      en: 'I was on one of those ships. So was Kolbein. Go on, völva, I am listening.',
    },
    {
      fr: "Une nuit, tout Skarnes a rêvé d'une femme rousse qui criait à la porte. Ils ont fui à temps.",
      en: 'One night, all of Skarnes dreamt of a red-haired woman shouting at the door. They fled in time.',
    },
    {
      fr: "Runa tenait la main de quelqu'un, dans la neige. On chante encore ça, chez nous. J'ai entendu la chanson.",
      en: "Runa was holding someone's hand, in the snow. They still sing of it, back home. I heard the song.",
    },
    {
      fr: "Mes couloirs sont bien silencieux. Laissez la porte ouverte\u00a0: j'aimerais entendre la fin.",
      en: 'My halls are so quiet. Leave the door open: I would like to hear the end.',
    },
  ],
}
