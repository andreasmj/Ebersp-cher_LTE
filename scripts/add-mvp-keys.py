#!/usr/bin/env python3
"""Adds the MVP keys (notifications, send screen, heater-started notice, ...) to docs/i18n/*.json.
Idempotent: existing keys are left alone. Run: python3 -I scripts/add-mvp-keys.py"""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent / 'docs' / 'i18n'
NEW = {
 'notif.remindTitle': {
  'nb': 'Send {command}', 'en': 'Send {command}', 'de': '{command} senden', 'sv': 'Skicka {command}',
  'da': 'Send {command}', 'fi': 'Lähetä {command}', 'es': 'Enviar {command}', 'fr': 'Envoyer {command}'},
 'notif.remind': {
  'nb': 'Husk å sende planlagt oppvarming kl. {time} til {vehicle}. Trykk for å åpne meldingen.',
  'en': 'Remember to send the scheduled heating for {time} to {vehicle}. Tap to open the message.',
  'de': 'Denk daran, die geplante Vorwärmung für {time} an {vehicle} zu senden. Tippen, um die Nachricht zu öffnen.',
  'sv': 'Glöm inte att skicka den planerade förvärmningen kl. {time} till {vehicle}. Tryck för att öppna meddelandet.',
  'da': 'Husk at sende den planlagte opvarmning kl. {time} til {vehicle}. Tryk for at åbne beskeden.',
  'fi': 'Muista lähettää suunniteltu esilämmitys klo {time} kohteeseen {vehicle}. Avaa viesti napauttamalla.',
  'es': 'Recuerda enviar el precalentamiento programado para las {time} a {vehicle}. Toca para abrir el mensaje.',
  'fr': 'Pense à envoyer le préchauffage prévu à {time} à {vehicle}. Touche pour ouvrir le message.'},
 'notif.reserveTitle': {
  'nb': 'Starten er ikke sendt', 'en': 'The start has not been sent', 'de': 'Der Start wurde nicht gesendet',
  'sv': 'Starten har inte skickats', 'da': 'Starten er ikke sendt', 'fi': 'Käynnistystä ei ole lähetetty',
  'es': 'El arranque no se ha enviado', 'fr': 'Le démarrage n’a pas été envoyé'},
 'notif.reserve': {
  'nb': 'Planlagt start kl. {time} er ikke sendt til {vehicle}. Trykk for å sende START nå.',
  'en': 'The scheduled start at {time} was not sent to {vehicle}. Tap to send START now.',
  'de': 'Der geplante Start um {time} wurde nicht an {vehicle} gesendet. Tippen, um jetzt START zu senden.',
  'sv': 'Den planerade starten kl. {time} har inte skickats till {vehicle}. Tryck för att skicka START nu.',
  'da': 'Den planlagte start kl. {time} er ikke sendt til {vehicle}. Tryk for at sende START nu.',
  'fi': 'Suunniteltua käynnistystä klo {time} ei ole lähetetty kohteeseen {vehicle}. Lähetä START nyt napauttamalla.',
  'es': 'El arranque programado para las {time} no se envió a {vehicle}. Toca para enviar START ahora.',
  'fr': 'Le démarrage prévu à {time} n’a pas été envoyé à {vehicle}. Touche pour envoyer START maintenant.'},
 'notif.channel': {
  'nb': 'Påminnelser', 'en': 'Reminders', 'de': 'Erinnerungen', 'sv': 'Påminnelser',
  'da': 'Påmindelser', 'fi': 'Muistutukset', 'es': 'Recordatorios', 'fr': 'Rappels'},
 'notif.permission.title': {
  'nb': 'Slå på varsler', 'en': 'Turn on notifications', 'de': 'Mitteilungen aktivieren', 'sv': 'Aktivera aviseringar',
  'da': 'Slå notifikationer til', 'fi': 'Ota ilmoitukset käyttöön', 'es': 'Activa las notificaciones', 'fr': 'Active les notifications'},
 'notif.permission.body': {
  'nb': 'Varmestart minner deg på å sende START kvelden før. Uten varsler får du ingen påminnelser.',
  'en': 'Varmestart reminds you to send START the evening before. Without notifications you get no reminders.',
  'de': 'Varmestart erinnert dich am Vorabend daran, START zu senden. Ohne Mitteilungen gibt es keine Erinnerungen.',
  'sv': 'Varmestart påminner dig om att skicka START kvällen innan. Utan aviseringar får du inga påminnelser.',
  'da': 'Varmestart minder dig om at sende START aftenen før. Uden notifikationer får du ingen påmindelser.',
  'fi': 'Varmestart muistuttaa lähettämään START-viestin edellisenä iltana. Ilman ilmoituksia et saa muistutuksia.',
  'es': 'Varmestart te recuerda enviar START la tarde anterior. Sin notificaciones no recibirás recordatorios.',
  'fr': 'Varmestart te rappelle d’envoyer START la veille au soir. Sans notifications, tu ne reçois aucun rappel.'},
 'notif.permission.cta': {
  'nb': 'Slå på varsler', 'en': 'Turn on notifications', 'de': 'Mitteilungen aktivieren', 'sv': 'Aktivera aviseringar',
  'da': 'Slå notifikationer til', 'fi': 'Ota ilmoitukset käyttöön', 'es': 'Activar notificaciones', 'fr': 'Activer les notifications'},
 'notif.permission.denied': {
  'nb': 'Varsler er slått av for Varmestart. Slå dem på i systeminnstillingene for å få påminnelser.',
  'en': 'Notifications are off for Varmestart. Turn them on in system settings to get reminders.',
  'de': 'Mitteilungen sind für Varmestart ausgeschaltet. Aktiviere sie in den Systemeinstellungen, um Erinnerungen zu erhalten.',
  'sv': 'Aviseringar är avstängda för Varmestart. Slå på dem i systeminställningarna för att få påminnelser.',
  'da': 'Notifikationer er slået fra for Varmestart. Slå dem til i systemindstillingerne for at få påmindelser.',
  'fi': 'Varmestartin ilmoitukset on poistettu käytöstä. Ota ne käyttöön järjestelmäasetuksissa saadaksesi muistutuksia.',
  'es': 'Las notificaciones de Varmestart están desactivadas. Actívalas en los ajustes del sistema para recibir recordatorios.',
  'fr': 'Les notifications de Varmestart sont désactivées. Active-les dans les réglages du système pour recevoir des rappels.'},
 'notif.permission.open': {
  'nb': 'Åpne systeminnstillinger', 'en': 'Open system settings', 'de': 'Systemeinstellungen öffnen', 'sv': 'Öppna systeminställningar',
  'da': 'Åbn systemindstillinger', 'fi': 'Avaa järjestelmäasetukset', 'es': 'Abrir ajustes del sistema', 'fr': 'Ouvrir les réglages'},
 'send.opening': {
  'nb': 'Åpner meldingen …', 'en': 'Opening the message …', 'de': 'Nachricht wird geöffnet …', 'sv': 'Öppnar meddelandet …',
  'da': 'Åbner beskeden …', 'fi': 'Avataan viestiä …', 'es': 'Abriendo el mensaje …', 'fr': 'Ouverture du message …'},
 'send.question': {
  'nb': 'Sendte du meldingen?', 'en': 'Did you send the message?', 'de': 'Hast du die Nachricht gesendet?', 'sv': 'Skickade du meddelandet?',
  'da': 'Sendte du beskeden?', 'fi': 'Lähetitkö viestin?', 'es': '¿Enviaste el mensaje?', 'fr': 'As-tu envoyé le message ?'},
 'send.yes': {
  'nb': 'Ja, sendt', 'en': 'Yes, sent', 'de': 'Ja, gesendet', 'sv': 'Ja, skickat',
  'da': 'Ja, sendt', 'fi': 'Kyllä, lähetetty', 'es': 'Sí, enviado', 'fr': 'Oui, envoyé'},
 'send.again': {
  'nb': 'Åpne meldingen igjen', 'en': 'Open the message again', 'de': 'Nachricht erneut öffnen', 'sv': 'Öppna meddelandet igen',
  'da': 'Åbn beskeden igen', 'fi': 'Avaa viesti uudelleen', 'es': 'Abrir el mensaje de nuevo', 'fr': 'Rouvrir le message'},
 'send.unavailable': {
  'nb': 'Denne enheten kan ikke sende SMS. Send teksten manuelt:',
  'en': 'This device cannot send SMS. Send the text manually:',
  'de': 'Dieses Gerät kann keine SMS senden. Sende den Text manuell:',
  'sv': 'Den här enheten kan inte skicka SMS. Skicka texten manuellt:',
  'da': 'Denne enhed kan ikke sende SMS. Send teksten manuelt:',
  'fi': 'Tämä laite ei voi lähettää tekstiviestejä. Lähetä teksti itse:',
  'es': 'Este dispositivo no puede enviar SMS. Envía el texto manualmente:',
  'fr': 'Cet appareil ne peut pas envoyer de SMS. Envoie le texte manuellement :'},
 'send.notSent': {
  'nb': 'Meldingen ble ikke sendt.', 'en': 'The message was not sent.', 'de': 'Die Nachricht wurde nicht gesendet.',
  'sv': 'Meddelandet skickades inte.', 'da': 'Beskeden blev ikke sendt.', 'fi': 'Viestiä ei lähetetty.',
  'es': 'El mensaje no se envió.', 'fr': 'Le message n’a pas été envoyé.'},
 'send.done': {
  'nb': 'Registrert som sendt.', 'en': 'Marked as sent.', 'de': 'Als gesendet vermerkt.', 'sv': 'Markerat som skickat.',
  'da': 'Registreret som sendt.', 'fi': 'Merkitty lähetetyksi.', 'es': 'Marcado como enviado.', 'fr': 'Marqué comme envoyé.'},
 'live.startedTitle': {
  'nb': 'Varmeren startet kl. {time}', 'en': 'Heater started at {time}', 'de': 'Standheizung gestartet um {time}',
  'sv': 'Värmaren startade kl. {time}', 'da': 'Varmeren startede kl. {time}', 'fi': 'Lämmitin käynnistyi klo {time}',
  'es': 'Calefactor iniciado a las {time}', 'fr': 'Chauffage démarré à {time}'},
 'live.startedBody': {
  'nb': 'Slår seg av ca. kl. {end}.', 'en': 'Switches off around {end}.', 'de': 'Schaltet sich gegen {end} ab.',
  'sv': 'Stängs av ca. kl. {end}.', 'da': 'Slukker ca. kl. {end}.', 'fi': 'Sammuu noin klo {end}.',
  'es': 'Se apaga hacia las {end}.', 'fr': 'S’arrête vers {end}.'},
 'live.startedContinuous': {
  'nb': 'Går til du sender STOP.', 'en': 'Runs until you send STOP.', 'de': 'Läuft, bis du STOP sendest.',
  'sv': 'Går tills du skickar STOP.', 'da': 'Kører, til du sender STOP.', 'fi': 'Käy, kunnes lähetät STOP.',
  'es': 'Funciona hasta que envíes STOP.', 'fr': 'Fonctionne jusqu’à ce que tu envoies STOP.'},
 'sched.once': {
  'nb': 'Én gang', 'en': 'Once', 'de': 'Einmalig', 'sv': 'En gång', 'da': 'Én gang', 'fi': 'Kerran', 'es': 'Una vez', 'fr': 'Une fois'},
 'sched.onceHelp': {
  'nb': 'Ingen dager valgt: gjelder bare neste gang.',
  'en': 'No days selected: applies to the next time only.',
  'de': 'Keine Tage gewählt: gilt nur für das nächste Mal.',
  'sv': 'Inga dagar valda: gäller bara nästa gång.',
  'da': 'Ingen dage valgt: gælder kun næste gang.',
  'fi': 'Ei päiviä valittu: koskee vain seuraavaa kertaa.',
  'es': 'Sin días seleccionados: solo se aplica la próxima vez.',
  'fr': 'Aucun jour choisi : valable seulement pour la prochaine fois.'},
 'sched.nextNone': {
  'nb': 'Ingen kommende starter', 'en': 'No upcoming starts', 'de': 'Keine anstehenden Starts', 'sv': 'Inga kommande starter',
  'da': 'Ingen kommende starter', 'fi': 'Ei tulevia käynnistyksiä', 'es': 'Sin arranques próximos', 'fr': 'Aucun démarrage prévu'},
 'sched.inactive': {
  'nb': 'Av', 'en': 'Off', 'de': 'Aus', 'sv': 'Av', 'da': 'Fra', 'fi': 'Pois', 'es': 'Desactivado', 'fr': 'Désactivé'},
 'home.sendNow': {
  'nb': 'Send nå', 'en': 'Send now', 'de': 'Jetzt senden', 'sv': 'Skicka nu', 'da': 'Send nu', 'fi': 'Lähetä nyt', 'es': 'Enviar ahora', 'fr': 'Envoyer maintenant'},
 'home.dueNow': {
  'nb': 'Send {command} nå for å få varm bil kl. {depart}',
  'en': 'Send {command} now to have a warm car at {depart}',
  'de': 'Sende jetzt {command}, damit das Auto um {depart} warm ist',
  'sv': 'Skicka {command} nu så är bilen varm kl. {depart}',
  'da': 'Send {command} nu, så er bilen varm kl. {depart}',
  'fi': 'Lähetä {command} nyt, niin auto on lämmin klo {depart}',
  'es': 'Envía {command} ahora para tener el coche caliente a las {depart}',
  'fr': 'Envoie {command} maintenant pour une voiture chaude à {depart}'},
 'home.sendsTonight': {
  'nb': 'Påminnelse {when}', 'en': 'Reminder {when}', 'de': 'Erinnerung {when}', 'sv': 'Påminnelse {when}',
  'da': 'Påmindelse {when}', 'fi': 'Muistutus {when}', 'es': 'Recordatorio {when}', 'fr': 'Rappel {when}'},
 'home.departAt': {
  'nb': 'Avreise {time}', 'en': 'Departure {time}', 'de': 'Abfahrt {time}', 'sv': 'Avresa {time}',
  'da': 'Afgang {time}', 'fi': 'Lähtö {time}', 'es': 'Salida {time}', 'fr': 'Départ {time}'},
 'home.noNumberShort': {
  'nb': 'Legg inn nummer først', 'en': 'Add the number first', 'de': 'Zuerst die Nummer eintragen', 'sv': 'Lägg först in numret',
  'da': 'Indtast nummeret først', 'fi': 'Lisää ensin numero', 'es': 'Introduce primero el número', 'fr': 'Saisis d’abord le numéro'},
 'settings.notifications': {
  'nb': 'Varsler', 'en': 'Notifications', 'de': 'Mitteilungen', 'sv': 'Aviseringar',
  'da': 'Notifikationer', 'fi': 'Ilmoitukset', 'es': 'Notificaciones', 'fr': 'Notifications'},
 'settings.moreApps': {
  'nb': 'Flere apper fra Tanum Studio', 'en': 'More apps from Tanum Studio', 'de': 'Weitere Apps von Tanum Studio',
  'sv': 'Fler appar från Tanum Studio', 'da': 'Flere apps fra Tanum Studio', 'fi': 'Lisää sovelluksia Tanum Studiolta',
  'es': 'Más apps de Tanum Studio', 'fr': 'Plus d’applis de Tanum Studio'},
 'settings.vehicleDefault': {
  'nb': 'Bilen', 'en': 'The car', 'de': 'Das Auto', 'sv': 'Bilen', 'da': 'Bilen', 'fi': 'Auto', 'es': 'El coche', 'fr': 'La voiture'},
 'settings.heatNotice': {
  'nb': 'Varsel når varmeren starter', 'en': 'Notice when the heater starts', 'de': 'Hinweis beim Start der Heizung',
  'sv': 'Avisering när värmaren startar', 'da': 'Besked når varmeren starter', 'fi': 'Ilmoitus lämmittimen käynnistyessä',
  'es': 'Aviso cuando arranca el calefactor', 'fr': 'Avis quand le chauffage démarre'},
 'settings.heatNoticeHelp': {
  'nb': 'Et varsel med starttid og beregnet sluttid. Det vises også på klokken. Du kan sveipe det bort.',
  'en': 'A notification with the start time and expected end time. It also shows on your watch. You can swipe it away.',
  'de': 'Eine Mitteilung mit Startzeit und erwartetem Ende. Sie erscheint auch auf der Uhr. Du kannst sie wegwischen.',
  'sv': 'En avisering med starttid och beräknad sluttid. Den visas även på klockan. Du kan svepa bort den.',
  'da': 'En notifikation med starttid og forventet sluttid. Den vises også på uret. Du kan stryge den væk.',
  'fi': 'Ilmoitus, jossa on käynnistysaika ja arvioitu päättymisaika. Näkyy myös kellossa. Voit pyyhkäistä sen pois.',
  'es': 'Una notificación con la hora de inicio y la de fin prevista. También aparece en el reloj. Puedes descartarla.',
  'fr': 'Une notification avec l’heure de démarrage et l’heure de fin prévue. Elle s’affiche aussi sur la montre. Tu peux la balayer.'},
 'settings.minutes': {
  'nb': 'minutter', 'en': 'minutes', 'de': 'Minuten', 'sv': 'minuter', 'da': 'minutter', 'fi': 'minuuttia', 'es': 'minutos', 'fr': 'minutes'},
}
LANGS = ['nb','en','de','sv','da','fi','es','fr']
def put(d, path, v):
    cur = d
    parts = path.split('.')
    for p in parts[:-1]:
        cur = cur.setdefault(p, {})
    if parts[-1] not in cur:
        cur[parts[-1]] = v
        return True
    return False
for l in LANGS:
    f = root / f'{l}.json'
    d = json.loads(f.read_text(encoding='utf-8'))
    added = 0
    for k, tr in NEW.items():
        assert set(tr) == set(LANGS), (k, set(LANGS) - set(tr))
        added += put(d, k, tr[l])
    f.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(l, 'added', added)
