/* ===== Вкладка «⚖ Похожие движения» (добавлено 27.12.26, идея Игоря): мат-модель движения линии.
   Первые цифры П1/Х/П2 на открытии → перед матчем. В базе ищутся сыгранные раньше матчи с теми же шестью цифрами.
   Только показывает, чем они закончились, — ставку не советует. Работает поверх DATA, COLS, VIEWS, render(). ===== */
(function(){
'use strict';
/* переводы: [uk, en, es, pt, de, fr, it, pl, tr]. Словари других вкладок не меняются: сюда попадают только новые строки */
const TL = ['uk', 'en', 'es', 'pt', 'de', 'fr', 'it', 'pl', 'tr'], TT = {
  "Нажмите на весы — останутся матчи с таким же сдвигом.": ["Натисніть на ваги — залишаться матчі з таким самим зсувом.", "Tap the scales to keep only matches with the same shift.", "Toca la balanza y quedarán solo los partidos con el mismo desplazamiento.", "Toque na balança e ficam só os jogos com o mesmo deslocamento.", "Tippe auf die Waage: Es bleiben nur Spiele mit derselben Verschiebung.", "Touchez la balance : seuls restent les matchs avec le même décalage.", "Tocca la bilancia: restano solo le partite con lo stesso spostamento.", "Naciśnij wagę — zostaną mecze z takim samym przesunięciem.", "Teraziye dokunun: yalnızca aynı kaymaya sahip maçlar kalır."],
  "⚽ Футбол": ["⚽ Футбол", "⚽ Football", "⚽ Fútbol", "⚽ Futebol", "⚽ Fußball", "⚽ Football", "⚽ Calcio", "⚽ Piłka nożna", "⚽ Futbol"],
  "🏀 Баскетбол": ["🏀 Баскетбол", "🏀 Basketball", "🏀 Baloncesto", "🏀 Basquete", "🏀 Basketball", "🏀 Basket", "🏀 Basket", "🏀 Koszykówka", "🏀 Basketbol"],
  "Баскетбол дня, где линия сдвинулась на цифру: например, П2 было 3., стало 2. Сравниваем только с баскетболом.": ["Баскетбол дня, де лінія зсунулась на цифру: наприклад, П2 було 3., стало 2. Порівнюємо лише з баскетболом.", "Basketball games of the day where the line moved by a digit: for example, 2 went from 3. to 2. Compared with basketball only.", "Baloncesto del día en el que la línea cambió de cifra: por ejemplo, el 2 pasó de 3. a 2. Se compara solo con baloncesto.", "Basquete do dia em que a linha mudou de algarismo: por exemplo, o 2 passou de 3. para 2. Compara-se só com basquete.", "Basketball des Tages, bei dem die Linie um eine Ziffer gesprungen ist: zum Beispiel 2 von 3. auf 2. Verglichen wird nur mit Basketball.", "Basket du jour où la ligne a changé de chiffre : par exemple, le 2 est passé de 3. à 2. Comparaison uniquement avec le basket.", "Basket del giorno in cui la linea ha cambiato cifra: per esempio, il 2 è passato da 3. a 2. Si confronta solo con il basket.", "Koszykówka dnia, w której linia zmieniła cyfrę: na przykład 2 było 3., jest 2. Porównujemy tylko z koszykówką.", "Oranın bir rakam değiştiği günün basketbol maçları: örneğin 2 oranı 3. iken 2. oldu. Yalnızca basketbolla karşılaştırılır."],
  "Совпадают первые цифры П1 и П2 на открытии и перед матчем. Победа — с овертаймом. Форы и тоталы у каждого матча свои. Это история, а не прогноз.": ["Збігаються перші цифри П1 і П2 на відкритті та перед матчем. Перемога — з овертаймом. Фори й тотали в кожного матчу свої. Це історія, а не прогноз.", "The first digits of 1 and 2 match at opening and before the game. Wins include overtime. Each game has its own handicap and total. This is history, not a prediction.", "Coinciden las primeras cifras de 1 y 2 en la apertura y antes del partido. La victoria incluye la prórroga. Cada partido tiene su hándicap y su total. Es historial, no un pronóstico.", "Coincidem os primeiros algarismos de 1 e 2 na abertura e antes do jogo. A vitória inclui prolongamento. Cada jogo tem o seu handicap e total. É histórico, não um palpite.", "Die ersten Ziffern von 1 und 2 stimmen bei Eröffnung und vor dem Spiel überein. Sieg inklusive Verlängerung. Handicap und Total sind bei jedem Spiel eigene. Das ist Historie, keine Prognose.", "Les premiers chiffres de 1 et 2 coïncident à l’ouverture et avant le match. Victoire prolongation comprise. Handicap et total propres à chaque match. C’est un historique, pas un pronostic.", "Coincidono le prime cifre di 1 e 2 in apertura e prima della partita. La vittoria comprende i supplementari. Handicap e totale sono propri di ogni partita. È uno storico, non un pronostico.", "Zgadzają się pierwsze cyfry 1 i 2 na otwarciu i przed meczem. Wygrana z dogrywką. Handicap i total są własne dla każdego meczu. To historia, a nie prognoza.", "Açılışta ve maçtan önce 1 ve 2’nin ilk rakamları aynıdır. Galibiyete uzatma dahildir. Her maçın handikabı ve toplamı kendine aittir. Bu geçmiştir, tahmin değil."],
  "Нажатие на весы": ["Натискання на ваги", "Tapping the scales", "Tocar la balanza", "Tocar na balança", "Tippen auf die Waage", "Toucher la balance", "Toccare la bilancia", "Naciśnięcie wagi", "Teraziye dokunma"],
  "В окне матча весы можно нажать. Например, нажмите «хоз 2%»: останутся только похожие матчи, где линия сдвинулась к хозяевам на 2%, и все итоги пересчитаются по ним. Второе нажатие возвращает весь список.": ["У вікні матчу ваги можна натиснути. Наприклад, натисніть «хоз 2%»: залишаться лише схожі матчі, де лінія зсунулась до господарів на 2%, і всі підсумки перерахуються за ними. Друге натискання повертає весь список.", "The scales in the match window can be tapped. For example, tap “home 2%”: only similar matches where the line moved 2% towards the home side remain, and all results are recalculated for them. A second tap brings back the full list.", "La balanza de la ventana del partido se puede tocar. Por ejemplo, toca la de local 2%: quedan solo los partidos similares en los que la línea se movió un 2% hacia el local, y todos los resultados se recalculan. Un segundo toque devuelve la lista completa.", "A balança na janela do jogo pode ser tocada. Por exemplo, toque na de casa 2%: ficam só os jogos semelhantes em que a linha se moveu 2% para a equipa da casa, e todos os resultados são recalculados. Um segundo toque traz a lista completa.", "Die Waage im Spielfenster lässt sich antippen. Tippe zum Beispiel auf Heim 2%: Es bleiben nur ähnliche Spiele, bei denen sich die Linie um 2% zum Heimteam bewegt hat, und alle Ergebnisse werden neu berechnet. Erneutes Tippen zeigt wieder die ganze Liste.", "La balance de la fenêtre du match est cliquable. Par exemple, touchez domicile 2% : seuls restent les matchs similaires où la ligne a bougé de 2% vers l’équipe à domicile, et tous les résultats sont recalculés. Un second appui ramène toute la liste.", "La bilancia nella finestra della partita si può toccare. Per esempio, tocca casa 2%: restano solo le partite simili in cui la linea si è mossa del 2% verso la squadra di casa e tutti i risultati vengono ricalcolati. Un secondo tocco riporta l’elenco completo.", "Wagę w oknie meczu można nacisnąć. Na przykład naciśnij gospodarze 2%: zostaną tylko podobne mecze, w których linia przesunęła się o 2% w stronę gospodarzy, a wszystkie wyniki przeliczą się dla nich. Drugie naciśnięcie przywraca całą listę.", "Maç penceresindeki teraziye dokunulabilir. Örneğin ev sahibi %2’ye dokunun: yalnızca oranın ev sahibine %2 kaydığı benzer maçlar kalır ve tüm sonuçlar onlara göre yeniden hesaplanır. İkinci dokunuş listenin tamamını geri getirir."],
  "Баскетбол отдельно": ["Баскетбол окремо", "Basketball is separate", "Baloncesto aparte", "Basquete à parte", "Basketball getrennt", "Le basket à part", "Basket a parte", "Koszykówka osobno", "Basketbol ayrı"],
  "Внутри вкладки две кнопки: футбол и баскетбол. Они не смешиваются. В баскетболе нет ничьей, поэтому сравниваются четыре цифры: П1 и П2 на открытии и перед матчем.": ["Усередині вкладки дві кнопки: футбол і баскетбол. Вони не змішуються. У баскетболі немає нічиєї, тому порівнюються чотири цифри: П1 і П2 на відкритті та перед матчем.", "The tab has two buttons: football and basketball. They are never mixed. Basketball has no draw, so four digits are compared: 1 and 2 at opening and before the game.", "La pestaña tiene dos botones: fútbol y baloncesto. No se mezclan. En baloncesto no hay empate, por eso se comparan cuatro cifras: 1 y 2 en la apertura y antes del partido.", "A aba tem dois botões: futebol e basquete. Não se misturam. No basquete não há empate, por isso comparam-se quatro algarismos: 1 e 2 na abertura e antes do jogo.", "Im Reiter gibt es zwei Knöpfe: Fußball und Basketball. Sie werden nicht vermischt. Im Basketball gibt es kein Remis, daher werden vier Ziffern verglichen: 1 und 2 bei Eröffnung und vor dem Spiel.", "L’onglet a deux boutons : football et basket. Ils ne se mélangent pas. Au basket, il n’y a pas de nul ; on compare donc quatre chiffres : 1 et 2 à l’ouverture et avant le match.", "Nella scheda ci sono due pulsanti: calcio e basket. Non si mescolano. Nel basket non c’è pareggio, quindi si confrontano quattro cifre: 1 e 2 in apertura e prima della partita.", "W zakładce są dwa przyciski: piłka nożna i koszykówka. Nie są mieszane. W koszykówce nie ma remisu, więc porównywane są cztery cyfry: 1 i 2 na otwarciu i przed meczem.", "Sekmede iki düğme var: futbol ve basketbol. Birbirine karıştırılmaz. Basketbolda beraberlik yoktur, bu yüzden dört rakam karşılaştırılır: açılışta ve maçtan önce 1 ile 2."],
  '⚖ Похожие движения': ['⚖ Схожі рухи', '⚖ Similar moves', '⚖ Movimientos similares', '⚖ Movimentos semelhantes', '⚖ Ähnliche Bewegungen', '⚖ Mouvements similaires', '⚖ Movimenti simili', '⚖ Podobne ruchy', '⚖ Benzer hareketler'],
  'Похожих': ['Схожих', 'Similar', 'Similares', 'Semelhantes', 'Ähnliche', 'Similaires', 'Simili', 'Podobnych', 'Benzer'],
  'Чем закончились': ['Чим закінчились', 'How they ended', 'Cómo acabaron', 'Como terminaram', 'Wie sie endeten', 'Résultats', 'Come sono finite', 'Jak się skończyły', 'Nasıl bitti'],
  'Показать похожие матчи': ['Показати схожі матчі', 'Show similar matches', 'Ver partidos similares', 'Ver jogos semelhantes', 'Ähnliche Spiele zeigen', 'Voir les matchs similaires', 'Mostra partite simili', 'Pokaż podobne mecze', 'Benzer maçları göster'],
  'мало матчей': ['мало матчів', 'too few matches', 'pocos partidos', 'poucos jogos', 'zu wenige Spiele', 'trop peu de matchs', 'poche partite', 'za mało meczów', 'az maç'],
  'Открытие': ['Відкриття', 'Opening', 'Apertura', 'Abertura', 'Eröffnung', 'Ouverture', 'Apertura', 'Otwarcie', 'Açılış'],
  'Сейчас': ['Зараз', 'Now', 'Ahora', 'Agora', 'Jetzt', 'Maintenant', 'Ora', 'Teraz', 'Şimdi'],
  'Весы': ['Ваги', 'Scales', 'Balanza', 'Balança', 'Waage', 'Balance', 'Bilancia', 'Waga', 'Terazi'],
  'Перед матчем': ['Перед матчем', 'Before kick-off', 'Antes del partido', 'Antes do jogo', 'Vor dem Spiel', 'Avant le match', 'Prima della partita', 'Przed meczem', 'Maçtan önce'],
  'кф ещё двигается': ['кф ще рухається', 'odds still moving', 'la cuota aún se mueve', 'a odd ainda se move', 'Quote bewegt sich noch', 'la cote bouge encore', 'la quota si muove ancora', 'kurs jeszcze się zmienia', 'oran hâlâ değişiyor'],
  'С таким же движением в базе:': ['З таким самим рухом у базі:', 'Same movement in the database:', 'Con el mismo movimiento en la base:', 'Com o mesmo movimento na base:', 'Gleiche Bewegung in der Datenbank:', 'Même mouvement dans la base :', 'Stesso movimento nel database:', 'Z takim samym ruchem w bazie:', 'Veritabanında aynı hareket:'],
  'Показать все': ['Показати всі', 'Show all', 'Ver todos', 'Ver todos', 'Alle zeigen', 'Tout afficher', 'Mostra tutte', 'Pokaż wszystkie', 'Tümünü göster'],
  'из': ['з', 'of', 'de', 'de', 'von', 'sur', 'su', 'z', '/'],
  'Закрыть': ['Закрити', 'Close', 'Cerrar', 'Fechar', 'Schließen', 'Fermer', 'Chiudi', 'Zamknij', 'Kapat'],
  'Совпадают первые цифры П1, Х и П2 на открытии и перед матчем. Это история, а не прогноз.': [
    'Збігаються перші цифри П1, Х і П2 на відкритті та перед матчем. Це історія, а не прогноз.',
    'The first digits of 1, X and 2 match at opening and before kick-off. This is history, not a prediction.',
    'Coinciden las primeras cifras de 1, X y 2 en la apertura y antes del partido. Es historial, no un pronóstico.',
    'Coincidem os primeiros algarismos de 1, X e 2 na abertura e antes do jogo. É histórico, não um palpite.',
    'Die ersten Ziffern von 1, X und 2 stimmen bei Eröffnung und vor dem Spiel überein. Das ist Historie, keine Prognose.',
    'Les premiers chiffres de 1, X et 2 coïncident à l’ouverture et avant le match. C’est un historique, pas un pronostic.',
    'Coincidono le prime cifre di 1, X e 2 in apertura e prima della partita. È uno storico, non un pronostico.',
    'Zgadzają się pierwsze cyfry 1, X i 2 na otwarciu i przed meczem. To historia, a nie prognoza.',
    '1, X ve 2 oranlarının ilk rakamları açılışta ve maçtan önce aynıdır. Bu geçmiş veridir, tahmin değildir.'],
  'Матчи дня, где линия сдвинулась на цифру: например, П2 было 5., стало 4. Нажмите на итоги, чтобы увидеть похожие матчи.': [
    'Матчі дня, де лінія зсунулась на цифру: наприклад, П2 було 5., стало 4. Натисніть на підсумки, щоб побачити схожі матчі.',
    'Matches of the day where the line moved by a digit: for example, 2 went from 5. to 4. Tap the results to see similar matches.',
    'Partidos del día en los que la línea cambió de cifra: por ejemplo, el 2 pasó de 5. a 4. Toca los resultados para ver partidos similares.',
    'Jogos do dia em que a linha mudou de algarismo: por exemplo, o 2 foi de 5. para 4. Toque nos resultados para ver jogos semelhantes.',
    'Spiele des Tages, bei denen sich die Linie um eine Ziffer bewegt hat: zum Beispiel 2 von 5. auf 4. Tippe auf die Ergebnisse, um ähnliche Spiele zu sehen.',
    'Matchs du jour où la ligne a changé de chiffre : par exemple, le 2 est passé de 5. à 4. Touchez les résultats pour voir les matchs similaires.',
    'Partite del giorno in cui la linea ha cambiato cifra: ad esempio il 2 è passato da 5. a 4. Tocca i risultati per vedere le partite simili.',
    'Mecze dnia, w których linia przesunęła się o cyfrę: na przykład 2 spadło z 5. na 4. Naciśnij wyniki, aby zobaczyć podobne mecze.',
    'Oranın ilk rakamının değiştiği günün maçları: örneğin 2 oranı 5.’ten 4.’e indi. Benzer maçları görmek için sonuçlara dokunun.'],
  /* «Как читать» */
  'Вкладка собирает футбольные матчи дня, в которых линия сдвинулась так, что у П1, Х или П2 поменялась первая цифра. Для каждого показано, чем раньше заканчивались матчи с точно таким же движением.': [
    'Вкладка збирає футбольні матчі дня, у яких лінія зсунулась так, що в П1, Х або П2 змінилась перша цифра. Для кожного показано, чим раніше закінчувались матчі з точно таким самим рухом.',
    'This tab collects the day’s football matches where the line moved enough to change the first digit of 1, X or 2. For each one it shows how earlier matches with exactly the same movement ended.',
    'Esta pestaña reúne los partidos de fútbol del día en los que la línea se movió hasta cambiar la primera cifra de 1, X o 2. En cada uno se ve cómo acabaron antes los partidos con ese mismo movimiento.',
    'Esta aba reúne os jogos de futebol do dia em que a linha se moveu a ponto de mudar o primeiro algarismo de 1, X ou 2. Em cada um se vê como terminaram antes os jogos com o mesmo movimento.',
    'Dieser Reiter sammelt die Fußballspiele des Tages, bei denen sich die Linie so bewegt hat, dass sich die erste Ziffer von 1, X oder 2 geändert hat. Zu jedem Spiel siehst du, wie frühere Spiele mit genau dieser Bewegung endeten.',
    'Cet onglet réunit les matchs de football du jour où la ligne a bougé au point de changer le premier chiffre de 1, X ou 2. Pour chacun, on voit comment se sont terminés les matchs précédents avec exactement le même mouvement.',
    'Questa scheda raccoglie le partite di calcio del giorno in cui la linea si è mossa tanto da cambiare la prima cifra di 1, X o 2. Per ognuna si vede come sono finite in passato le partite con lo stesso identico movimento.',
    'Zakładka zbiera mecze piłkarskie dnia, w których linia przesunęła się tak, że zmieniła się pierwsza cyfra 1, X lub 2. Przy każdym widać, jak kończyły się wcześniejsze mecze z dokładnie takim samym ruchem.',
    'Bu sekme, oranın 1, X veya 2’nin ilk rakamını değiştirecek kadar hareket ettiği günün futbol maçlarını toplar. Her biri için, tam olarak aynı harekete sahip önceki maçların nasıl bittiği gösterilir.'],
  'Что сравнивается': ['Що порівнюється', 'What is compared', 'Qué se compara', 'O que se compara', 'Was verglichen wird', 'Ce qui est comparé', 'Cosa si confronta', 'Co się porównuje', 'Ne karşılaştırılıyor'],
  'Шесть цифр: П1, Х и П2 на открытии и они же перед матчем. Запись «1. / 4. / 5.» значит: П1 от 1.00 до 1.99, Х от 4.00 до 4.99, П2 от 5.00 до 5.99. Должны совпасть все шесть.': [
    'Шість цифр: П1, Х і П2 на відкритті та вони ж перед матчем. Запис «1. / 4. / 5.» означає: П1 від 1.00 до 1.99, Х від 4.00 до 4.99, П2 від 5.00 до 5.99. Мають збігтися всі шість.',
    'Six digits: 1, X and 2 at opening and the same three before kick-off. “1. / 4. / 5.” means 1 from 1.00 to 1.99, X from 4.00 to 4.99 and 2 from 5.00 to 5.99. All six must match.',
    'Seis cifras: 1, X y 2 en la apertura y las mismas antes del partido. «1. / 4. / 5.» significa: 1 entre 1.00 y 1.99, X entre 4.00 y 4.99, 2 entre 5.00 y 5.99. Deben coincidir las seis.',
    'Seis algarismos: 1, X e 2 na abertura e os mesmos antes do jogo. «1. / 4. / 5.» significa: 1 entre 1.00 e 1.99, X entre 4.00 e 4.99, 2 entre 5.00 e 5.99. Os seis têm de coincidir.',
    'Sechs Ziffern: 1, X und 2 bei Eröffnung und dieselben vor dem Spiel. «1. / 4. / 5.» bedeutet: 1 von 1.00 bis 1.99, X von 4.00 bis 4.99, 2 von 5.00 bis 5.99. Alle sechs müssen übereinstimmen.',
    'Six chiffres : 1, X et 2 à l’ouverture, puis les mêmes avant le match. « 1. / 4. / 5. » signifie : 1 de 1.00 à 1.99, X de 4.00 à 4.99, 2 de 5.00 à 5.99. Les six doivent coïncider.',
    'Sei cifre: 1, X e 2 in apertura e le stesse prima della partita. «1. / 4. / 5.» significa: 1 da 1.00 a 1.99, X da 4.00 a 4.99, 2 da 5.00 a 5.99. Devono coincidere tutte e sei.',
    'Sześć cyfr: 1, X i 2 na otwarciu oraz te same przed meczem. Zapis «1. / 4. / 5.» oznacza: 1 od 1.00 do 1.99, X od 4.00 do 4.99, 2 od 5.00 do 5.99. Muszą się zgadzać wszystkie sześć.',
    'Altı rakam: açılışta 1, X ve 2 ile maçtan önce aynı üçü. «1. / 4. / 5.» şu demektir: 1 oranı 1.00–1.99, X 4.00–4.99, 2 oranı 5.00–5.99 arasında. Altısı da aynı olmalıdır.'],
  'Похожих и чем закончились': ['Схожих і чим закінчились', 'Similar and how they ended', 'Similares y cómo acabaron', 'Semelhantes e como terminaram', 'Ähnliche und wie sie endeten', 'Similaires et résultats', 'Simili e come sono finite', 'Podobnych i jak się skończyły', 'Benzer ve nasıl bitti'],
  'Сколько таких матчей нашлось и сколько раз были П1, Х и П2. Зелёным отмечен исход, который был во всех похожих матчах, если их не меньше 5. Меньше 5 — «мало матчей».': [
    'Скільки таких матчів знайшлося і скільки разів були П1, Х та П2. Зеленим позначено результат, який був у всіх схожих матчах, якщо їх не менше 5. Менше 5 — «мало матчів».',
    'How many such matches were found and how many times 1, X and 2 came in. Green marks an outcome that came in every similar match, if there are at least 5. Fewer than 5 is “too few matches”.',
    'Cuántos partidos así se encontraron y cuántas veces salió 1, X y 2. En verde, el resultado que se dio en todos los similares, si son al menos 5. Con menos de 5: «pocos partidos».',
    'Quantos jogos assim foram encontrados e quantas vezes deu 1, X e 2. Em verde, o resultado que ocorreu em todos os semelhantes, se forem pelo menos 5. Com menos de 5: «poucos jogos».',
    'Wie viele solche Spiele gefunden wurden und wie oft 1, X und 2 kamen. Grün ist ein Ausgang, der in allen ähnlichen Spielen kam, wenn es mindestens 5 sind. Weniger als 5: «zu wenige Spiele».',
    'Combien de matchs de ce type ont été trouvés et combien de fois 1, X et 2 sont sortis. En vert, l’issue observée dans tous les matchs similaires s’il y en a au moins 5. Moins de 5 : « trop peu de matchs ».',
    'Quante partite così sono state trovate e quante volte sono usciti 1, X e 2. In verde l’esito uscito in tutte le partite simili, se sono almeno 5. Meno di 5: «poche partite».',
    'Ile takich meczów znaleziono i ile razy padły 1, X i 2. Na zielono wynik, który był we wszystkich podobnych meczach, jeśli jest ich co najmniej 5. Mniej niż 5: «za mało meczów».',
    'Böyle kaç maç bulunduğu ve 1, X ile 2’nin kaç kez geldiği. En az 5 benzer maç varsa, hepsinde gelen sonuç yeşil gösterilir. 5’ten azsa «az maç» yazar.'],
  'Окно матча': ['Вікно матчу', 'Match window', 'Ventana del partido', 'Janela do jogo', 'Spielfenster', 'Fenêtre du match', 'Finestra della partita', 'Okno meczu', 'Maç penceresi'],
  'Нажмите на итоги: откроются все рынки и список похожих матчей. Число под рынком — плюс или минус в ставках, если каждый раз ставить одну и ту же сумму по кф перед матчем. Весы показывают, к кому сдвинулась линия, зелёный кф — что зашло.': [
    'Натисніть на підсумки: відкриються всі ринки та список схожих матчів. Число під ринком — плюс або мінус у ставках, якщо щоразу ставити ту саму суму за кф перед матчем. Ваги показують, до кого зсунулась лінія, зелений кф — що зайшло.',
    'Tap the results to open all markets and the list of similar matches. The number under a market is the profit or loss in stakes if you bet the same amount each time at the pre-match odds. The scales show which side the line moved to, green odds show what won.',
    'Toca los resultados: se abren todos los mercados y la lista de partidos similares. El número bajo el mercado es la ganancia o pérdida en apuestas si se apuesta siempre lo mismo a la cuota previa al partido. La balanza muestra hacia quién se movió la línea; la cuota verde, lo que acertó.',
    'Toque nos resultados: abrem-se todos os mercados e a lista de jogos semelhantes. O número sob o mercado é o ganho ou a perda em apostas, apostando sempre o mesmo valor na odd antes do jogo. A balança mostra para quem a linha se moveu; a odd verde, o que acertou.',
    'Tippe auf die Ergebnisse: Es öffnen sich alle Märkte und die Liste ähnlicher Spiele. Die Zahl unter dem Markt ist Gewinn oder Verlust in Einsätzen bei stets gleichem Einsatz zur Quote vor dem Spiel. Die Waage zeigt, zu wem sich die Linie bewegt hat, die grüne Quote, was gewonnen hat.',
    'Touchez les résultats : tous les marchés et la liste des matchs similaires s’ouvrent. Le nombre sous un marché est le gain ou la perte en mises, à mise constante et à la cote d’avant-match. La balance montre vers qui la ligne a bougé, la cote verte ce qui est passé.',
    'Tocca i risultati: si aprono tutti i mercati e l’elenco delle partite simili. Il numero sotto il mercato è il guadagno o la perdita in puntate, puntando sempre la stessa somma alla quota prima della partita. La bilancia mostra verso chi si è mossa la linea, la quota verde ciò che è uscito.',
    'Naciśnij wyniki: otworzą się wszystkie rynki i lista podobnych meczów. Liczba pod rynkiem to zysk lub strata w stawkach przy stałej kwocie po kursie sprzed meczu. Waga pokazuje, w czyją stronę przesunęła się linia, a zielony kurs — co weszło.',
    'Sonuçlara dokunun: tüm marketler ve benzer maçların listesi açılır. Marketin altındaki sayı, her seferinde maç öncesi orandan aynı tutar oynanırsa bahis birimi olarak kâr veya zarardır. Terazi oranın kime doğru hareket ettiğini, yeşil oran neyin tuttuğunu gösterir.'],
  'Когда смотреть': ['Коли дивитися', 'When to look', 'Cuándo mirar', 'Quando olhar', 'Wann man schaut', 'Quand regarder', 'Quando guardare', 'Kiedy patrzeć', 'Ne zaman bakmalı'],
  'Пока кф двигается, набор похожих матчей может измениться. Окончательным он становится, когда у матча появилась снежинка ❄ с временем: кф на сайте зафиксирован.': [
    'Поки кф рухається, набір схожих матчів може змінитися. Остаточним він стає, коли в матчу з’явилась сніжинка ❄ з часом: кф на сайті зафіксовано.',
    'While the odds are moving, the set of similar matches can change. It is final once the match has a snowflake ❄ with a time: the odds on the site are fixed.',
    'Mientras la cuota se mueve, el conjunto de partidos similares puede cambiar. Es definitivo cuando aparece el copo ❄ con la hora: la cuota en el sitio está fijada.',
    'Enquanto a odd se move, o conjunto de jogos semelhantes pode mudar. Fica definitivo quando aparece o floco ❄ com a hora: a odd no site está fixada.',
    'Solange sich die Quote bewegt, kann sich die Auswahl ähnlicher Spiele ändern. Endgültig ist sie, wenn beim Spiel die Schneeflocke ❄ mit Uhrzeit steht: Die Quote auf der Seite ist fixiert.',
    'Tant que la cote bouge, l’ensemble des matchs similaires peut changer. Il est définitif quand le flocon ❄ apparaît avec l’heure : la cote est figée sur le site.',
    'Finché la quota si muove, l’insieme delle partite simili può cambiare. Diventa definitivo quando compare il fiocco ❄ con l’ora: la quota sul sito è fissata.',
    'Dopóki kurs się zmienia, zestaw podobnych meczów może się zmienić. Ostateczny jest wtedy, gdy przy meczu pojawi się śnieżynka ❄ z godziną: kurs na stronie jest ustalony.',
    'Oran hareket ettikçe benzer maçlar değişebilir. Maçta saatli kar tanesi ❄ göründüğünde kesinleşir: sitedeki oran sabitlenmiştir.'],
  'Без данных из будущего': ['Без даних із майбутнього', 'No data from the future', 'Sin datos del futuro', 'Sem dados do futuro', 'Keine Daten aus der Zukunft', 'Sans données du futur', 'Nessun dato dal futuro', 'Bez danych z przyszłości', 'Gelecekten veri yok'],
  'Берутся только матчи, которые начались хотя бы за 3 часа до этого, то есть уже закончились. Для сыгранных матчей правило то же, поэтому их цифры не подгоняются задним числом.': [
    'Беруться лише матчі, які почалися щонайменше за 3 години до цього, тобто вже закінчилися. Для зіграних матчів правило те саме, тому їхні цифри не підганяються заднім числом.',
    'Only matches that kicked off at least 3 hours before this one are used, so they had already finished. The same rule applies to played matches, so their figures are never adjusted afterwards.',
    'Solo se usan partidos que empezaron al menos 3 horas antes, es decir, ya terminados. La regla es la misma para los partidos jugados, así que sus cifras no se ajustan a posteriori.',
    'Usam-se apenas jogos que começaram pelo menos 3 horas antes, ou seja, já terminados. A regra é a mesma para os jogos disputados, por isso os números não são ajustados depois.',
    'Es zählen nur Spiele, die mindestens 3 Stunden vorher begonnen haben, also schon beendet waren. Für gespielte Spiele gilt dieselbe Regel, ihre Zahlen werden also nicht nachträglich angepasst.',
    'Seuls comptent les matchs commencés au moins 3 heures plus tôt, donc déjà terminés. La règle est la même pour les matchs joués : leurs chiffres ne sont pas ajustés après coup.',
    'Si usano solo partite iniziate almeno 3 ore prima, quindi già finite. Per le partite giocate vale la stessa regola, perciò i numeri non vengono aggiustati a posteriori.',
    'Brane są tylko mecze, które zaczęły się co najmniej 3 godziny wcześniej, czyli już się skończyły. Dla rozegranych meczów zasada jest ta sama, więc ich liczby nie są dopasowywane po fakcie.',
    'Yalnızca bu maçtan en az 3 saat önce başlamış, yani bitmiş maçlar alınır. Oynanmış maçlar için de kural aynıdır; rakamlar sonradan uydurulmaz.'],
  'Что это не значит': ['Чого це не означає', 'What it does not mean', 'Lo que no significa', 'O que não significa', 'Was es nicht bedeutet', 'Ce que cela ne veut pas dire', 'Cosa non significa', 'Czego to nie oznacza', 'Ne anlama gelmez'],
  'Это не прогноз и не совет ставить. База пока небольшая, и даже 6 из 6 может быть совпадением. Смотрите вместе с категорией, местами и «Решением».': [
    'Це не прогноз і не порада ставити. База поки невелика, і навіть 6 з 6 може бути збігом. Дивіться разом із категорією, місцями та «Рішенням».',
    'It is not a prediction or advice to bet. The database is still small, and even 6 out of 6 can be a coincidence. Read it together with the category, table positions and “Decision”.',
    'No es un pronóstico ni un consejo para apostar. La base aún es pequeña y hasta 6 de 6 puede ser casualidad. Míralo junto con la categoría, los puestos y la «Decisión».',
    'Não é palpite nem conselho para apostar. A base ainda é pequena e até 6 de 6 pode ser coincidência. Veja junto com a categoria, as posições e a «Decisão».',
    'Das ist weder Prognose noch Wettempfehlung. Die Datenbank ist noch klein, selbst 6 von 6 kann Zufall sein. Schau es dir zusammen mit Kategorie, Tabellenplätzen und «Entscheidung» an.',
    'Ce n’est ni un pronostic ni un conseil de pari. La base est encore petite et même 6 sur 6 peut être un hasard. À lire avec la catégorie, le classement et la « Décision ».',
    'Non è un pronostico né un consiglio di scommessa. Il database è ancora piccolo e anche 6 su 6 può essere un caso. Guardalo insieme a categoria, posizioni e «Decisione».',
    'To nie prognoza ani rada, by stawiać. Baza jest jeszcze mała i nawet 6 z 6 może być przypadkiem. Patrz razem z kategorią, miejscami i «Decyzją».',
    'Bu bir tahmin veya bahis tavsiyesi değildir. Veritabanı henüz küçük; 6’da 6 bile tesadüf olabilir. Kategori, sıralama ve «Karar» ile birlikte değerlendirin.']
};
const NEW = new Set(Object.keys(TT).filter(k => !TXD[k]));   // строки, которых на сайте не было
NEW.forEach(k => { TXD[k] = [TT[k][0], TT[k][1]]; });
const _tx = tx;
tx = function(s){ const t = s && s.trim(), i = TL.indexOf(LANG); return i > 1 && NEW.has(t) ? s.replace(t, () => TT[t][i]) : _tx(s); };
const S = s => { const i = TL.indexOf(LANG); return i >= 0 && TT[s] ? TT[s][i] : s; }, V = 'mov', DONE = 3 * 3600, MIN = 5, K6 = ['p1o', 'xo', 'p2o', 'p1', 'x', 'p2'];
// ДОБАВЛЕНО 27.12.26: баскетбол — отдельная вкладка внутри «Похожих движений», с футболом не смешивается (там 4 цифры: П1 и П2)
const VB = 'mvk', MV = [V, VB], K4 = ['p1o', 'p2o', 'p1', 'p2'], BB = r => r.sp === 'b', KS = r => BB(r) ? K4 : K6, HF = r => KS(r).length / 2, OUT = r => BB(r) ? [['П1', 'p1'], ['П2', 'p2']] : [['П1', 'p1'], ['Х', 'x'], ['П2', 'p2']];
const KEY = r => { if (r._mk === undefined || r._mv !== r.p1 + '|' + r.x + '|' + r.p2){ r._mv = r.p1 + '|' + r.x + '|' + r.p2; r._mk = (BB(r) || (r.sp === 'f' && r.el)) && KS(r).every(k => +r[k] > 1) ? KS(r).map(k => Math.floor(+r[k])).join() : null; } return r._mk; };
const MOVED = r => { const k = KEY(r); if (!k) return false; const a = k.split(','); const n = a.length / 2; return a.slice(0, n).join() !== a.slice(n).join(); };
let IDX = null, SRC = null;
function similar(r){   // только матчи, которые ЗАКОНЧИЛИСЬ до начала этого (старт хотя бы на 3 часа раньше), новые сверху
  if (!IDX || SRC !== DATA){ IDX = new Map(); SRC = DATA; for (const d of DATA){ const k = goals(d) && KEY(d); if (k) IDX.has(k) ? IDX.get(k).push(d) : IDX.set(k, [d]); } IDX.forEach(l => l.sort((a, b) => b.ts - a.ts)); }
  return (IDX.get(KEY(r)) || []).filter(d => d.ts + DONE <= r.ts);
}
const cnt3 = (l, r) => OUT(r).map(([, k]) => l.filter(d => HIT[k](goals(d), d)).length);

VIEWS.push([V, '⚖ Похожие движения', r => { if (BB(r) || !MOVED(r)) return false; const d = dayDiff(r.dt); return view === V && DQ !== 't' ? true : d === 0; }]);
VIEWS.push([VB, '🏀 Баскетбол', r => { if (!BB(r) || !MOVED(r)) return false; const d = dayDiff(r.dt); return view === VB && DQ !== 't' ? true : d === 0; }]);
for (const c of COLS){
  if (c.only){ if (['p1o', 'xo', 'p2o', 'scl'].includes(c.k)) c.only = c.only.concat(c.k === 'xo' ? V : MV); }
  else if (c.k === 'x') c.hide = (c.hide || []).concat(VB);
  else if (!['dn', 'ch', 'dt', 'sc', 'pair', 'kc', 'kr', 'kp', 'p1', 'x', 'p2'].includes(c.k)) c.hide = (c.hide || []).concat(MV);
}
const MC = [{k:'mvn', only:MV, l:'Похожих', t:'num mvn', sep:true, nofilter:true, get: r => similar(r).length, f: v => String(v)}, {k:'mvr', only:MV, l:'Чем закончились', t:'txt mvr', nofilter:true, get: () => ''}];
// на телефоне итоги — сразу после команд, чтобы не листать таблицу вправо
if (PHN.matches) COLS.splice(COLS.findIndex(c => c.k === 'pair') + 1, 0, MC[1], MC[0]); else COLS.push(...MC);

document.head.insertAdjacentHTML('beforeend', `<style>
.mvb{font:600 12px var(--f-ui);display:inline-flex;align-items:center;gap:4px;background:transparent;border:0;padding:2px;cursor:pointer;color:var(--ink);white-space:nowrap}
.mvb i{font-style:normal;background:var(--panel2);border:1px solid var(--line);border-radius:6px;padding:2px 7px}.mvb i b{font-family:var(--f-num)}.mvb i.z{background:var(--hit-soft);color:var(--hit-txt);border-color:transparent}
.mvb em{font-style:normal;font-weight:500;color:var(--muted)}.mvb u{text-decoration:none;color:var(--accent);font-size:16px;line-height:1}
.mvb:focus-visible{outline:2px solid var(--accent);outline-offset:1px}#tbl td.mvr{text-align:left}#tbl td.mvn{font-weight:700;text-align:center}
.mvh{margin:0 0 8px;color:var(--muted);font-size:13px;line-height:1.4}
.mvtop{display:flex;align-items:center;gap:10px;max-width:620px;margin:0 auto 14px}.mvtop>div{flex:1;text-align:center;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:8px}
.mvtop small{display:block;color:var(--muted);font-size:12px}.mvtop b{display:block;font:700 20px var(--f-num);margin:2px 0}.mvtop span.o{font:500 12.5px var(--f-num);color:var(--muted)}.mvtop .fzd{font-size:12px;display:flex;justify-content:center;margin-top:2px}
.mvtop>div.mvs{flex:0 0 76px;background:none;border:0;padding:0}.mvs svg.sclg{width:40px;height:40px}.mvs .sct2,.mvl .sct2{display:block;font-size:11px;line-height:1.2;color:var(--muted)}.mvs svg,.mvl svg{display:block;margin:0 auto 1px}.mvs .scx,.mvl .scx{color:var(--accent);font-weight:600}
.mvg{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin:8px 0 14px}.mvg div{text-align:center;border:1px solid var(--line);background:var(--panel);border-radius:8px;padding:6px 2px;font-size:13px}
.mvg b,.mvg span,.mvg i{display:block;font-style:normal}.mvg i{font-family:var(--f-num);color:var(--muted)}.mvg .g{background:var(--hit-soft);color:var(--hit-txt);border-color:transparent}.mvg .g i{color:inherit}.mvg .r i{color:var(--miss)}
.mvl .rw{display:grid;grid-template-columns:52px minmax(150px,1.6fr) 60px repeat(3,1fr) 64px repeat(3,1fr);align-items:center;border-top:1px solid var(--line);min-height:42px;font-size:13.5px}
.mvl .rw>*{text-align:center;padding:4px 3px}.mvl .rw>.n{text-align:left}.mvl .rw .k{font-family:var(--f-num);align-self:stretch;display:flex;align-items:center;justify-content:center}.mvl .rw .hit{background:var(--hit);color:#fff;font-weight:600}
.mvl .rw .d{color:var(--muted);font-size:12px}.mvl .rw .c{font-weight:700;font-family:var(--f-num)}.mvl .rw.me{background:var(--hit-soft);border:1.5px solid var(--accent);border-radius:9px;margin:2px 0 6px;font-weight:600}.mvl .rw.me .d,.mvl .rw.me .sct2{color:var(--ink)}.mvl .rw.me+.rw{border-top:0}
.mvl .hd{color:var(--muted);font-size:12px;border:0;min-height:26px}.mvl .hd .a3{grid-column:span 3}
#msh .dhead{color:#eef3ef}#msh .dhead #msht{flex:1;text-align:center;font-size:21px;line-height:1.25;padding-left:46px}#msh .dhead #msht small{font-size:13px}#msh .dx{color:#eef3ef;border-color:rgba(255,255,255,.35)}
.mvsb{background:none;border:1px solid transparent;border-radius:9px;padding:3px 6px;margin:0 auto;cursor:pointer;color:inherit;font:inherit;display:inline-block}.mvsb:hover,.mvsb[aria-pressed=true]{border-color:var(--accent);background:var(--hit-soft)}.mvsb:focus-visible,.mvc:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.mvc{font:600 13px var(--f-ui);background:var(--hit-soft);color:var(--hit-txt);border:0;border-radius:999px;padding:4px 11px;cursor:pointer}
.mvm{display:block;margin:10px auto 0}
.mvg.b{grid-template-columns:repeat(6,1fr)}.mvl.b .rw{grid-template-columns:52px minmax(170px,1.8fr) 72px repeat(2,1fr) 64px repeat(2,1fr)}.mvl.b .hd .a3{grid-column:span 2}
@media (max-width:760px){#msh .dhead #msht{font-size:17px}.mvg.b{grid-template-columns:repeat(3,1fr)}.mvl.b .rw{grid-template-columns:repeat(2,1fr) 62px repeat(2,1fr)}.mvl.b .rw .n{grid-column:2/5}.mvl.b .rw .c{grid-column:5}.mvg{grid-template-columns:repeat(4,1fr)}.mvl .rw{grid-template-columns:repeat(3,1fr) 62px repeat(3,1fr);padding:4px 0}.mvl .rw .d{grid-column:1;text-align:left;order:0}.mvl .rw .n{grid-column:2/7}.mvl .rw .c{grid-column:7}.mvl .rw .k{min-height:38px}.mvl .hd .d,.mvl .hd .n,.mvl .hd .c{display:none}}
</style>`);

/* ---------- окно матча ---------- */
document.body.insertAdjacentHTML('beforeend', '<div class="dsh" id="msh" hidden role="dialog" aria-modal="true" aria-labelledby="msht"><div class="dbox"><div class="dhead"><b id="msht"></b><button type="button" class="dx" id="msx" aria-label="Закрыть">×</button></div><div class="dbody" id="msb"></div></div></div>');
const MKT = r => BB(r) ? [['П1','p1'],['П2','p2'],['Ф1','bf1'],['Ф2','bf2'],['ТМ','btm'],['ТБ','btb']] : [['П1','p1'],['Х','x'],['П2','p2'],['ТМ2.5','tm'],['ТБ2.5','tb'],['ОЗ-Да','oz'],['ОЗ-Нет','ozn']],
  PUSH = (m, d) => { const g = goals(d); return m === 'btm' || m === 'btb' ? d.btl == null || g[0] + g[1] === d.btl : m === 'bf1' || m === 'bf2' ? d.bfl == null || g[0] + d.bfl === g[1] : false; }, n2 = v => Number(v).toFixed(2);
let OPEN = null, ALL = false, SF = null;   // SF — выбранный сдвиг весов: +2 = хоз 2%, −2 = гост 2%
const SBTN = d => { const v = SHIFT(d), h = SCALE(d); return v && h ? `<button type="button" class="mvsb" data-s="${v}" aria-pressed="${v === SF}">${h}</button>` : h; };
function body(r){
  const L = similar(r), l = SF == null ? L : L.filter(d => SHIFT(d) === SF), k = KEY(r).split(','), H = HF(r), A = KS(r).slice(0, H), B = KS(r).slice(H), dg = a => a.map(x => x + '.').join(' / '), od = ks => ks.map(x => n2(r[x])).join(' · ');
  const st = r.sc ? '' : r.fz ? MARKH(r) : `<small>${S('кф ещё двигается')}</small>`;
  let h = `<div class="mvtop"><div><small>${S('Открытие')}</small><b>${dg(k.slice(0, H))}</b><span class="o">${od(A)}</span></div><div class="mvs">${SBTN(r)}</div><div><small>${S(r.sc || r.fz ? 'Перед матчем' : 'Сейчас')}</small><b>${dg(k.slice(H))}</b><span class="o">${od(B)}</span>${st}</div></div>`;
  h += `<div>${S('С таким же движением в базе:')} <b>${L.length}</b>${SF == null ? '' : ` · <button type="button" class="mvc" id="mssf"><span>${SF > 0 ? 'хоз' : 'гост'} ${Math.abs(SF)}%</span> <b>${l.length}</b> ×</button>`}${l.length < MIN ? ` · <span class="d">${S('мало матчей')}</span>` : ''}</div>`;
  if (L.length) h += `<p class="mvh" style="margin:4px 0 0">${S('Нажмите на весы — останутся матчи с таким же сдвигом.')}</p>`;
  if (l.length) h += `<div class="mvg${BB(r) ? ' b' : ''}">${MKT(r).map(([n, m]) => { const z = l.filter(d => d[m] != null && !PUSH(m, d)); if (!z.length) return ''; const w = z.filter(d => HIT[m](goals(d), d)), f = w.reduce((s, d) => s + d[m], 0) - z.length;
    return `<div class="${l.length < MIN ? '' : f > 0 ? 'g' : 'r'}"><b>${n}</b><span>${w.length} ${S('из')} ${z.length}</span><i>${f > 0 ? '+' : ''}${n2(f)}</i></div>`; }).join('')}</div>`;
  {   // первой строкой — сам матч, который смотрим (ИЗМЕНЕНО 27.12.26, Игорь)
    h += `<div class="mvl${BB(r) ? ' b' : ''}"><div class="rw hd"><span class="d"></span><span class="n"></span><span class="c"></span><span class="a3">${S('Открытие')}</span><span>${S('Весы')}</span><span class="a3">${S('Перед матчем')}</span></div>` +
      [r].concat(ALL || SF != null ? l : l.slice(0, 15)).map(d => { const g = goals(d), me = d === r; return `<div class="rw${me ? ' me' : ''}"><span class="d">${esc(String(d.dt).slice(0, 5))}</span><span class="n">${esc(d.h)} – ${esc(d.a)}</span><span class="c">${g ? g[0] + ':' + g[1] : esc(String(d.dt).slice(-5))}</span>` + A.map(x => `<span class="k">${n2(d[x])}</span>`).join('') + `<span>${SBTN(d)}</span>` + B.map(x => `<span class="k${g && HIT[x](g, d) ? ' hit' : ''}">${n2(d[x])}</span>`).join('') + '</div>'; }).join('') + '</div>';
    if (!ALL && SF == null && l.length > 15) h += `<button type="button" class="clear mvm" id="msall">${S('Показать все')} ${l.length}</button>`;
  }
  return h + `<p class="mvh" style="margin-top:12px">${S(BB(r) ? 'Совпадают первые цифры П1 и П2 на открытии и перед матчем. Победа — с овертаймом. Форы и тоталы у каждого матча свои. Это история, а не прогноз.' : 'Совпадают первые цифры П1, Х и П2 на открытии и перед матчем. Это история, а не прогноз.')}</p>`;
}
function draw(){ el('msb').innerHTML = body(OPEN); const b = el('msall'); if (b) b.onclick = () => { ALL = true; draw(); };
  el('msb').onclick = e => { const w = e.target.closest('.mvsb, #mssf'); if (!w) return; const v = w.id ? null : +w.dataset.s; SF = v === SF ? null : v; draw(); if (SF != null) el('msh').querySelector('.dbox').scrollTop = 0; }; applyLangDom(); }
function show(r){ OPEN = r; ALL = false; SF = null; el('msht').innerHTML = `${esc(r.h)} — ${esc(r.a)}<small>${esc(r.ch)} · ${esc(String(r.dt).replace(/^(\d\d\.\d\d)\.\d\d/, '$1'))}${r.sc ? ' · ' + esc(String(r.sc).replace(/\s*-\s*/, ':')) : ''}</small>`; draw(); el('msh').hidden = false; el('msh').querySelector('.dbox').scrollTop = 0; document.body.style.overflow = 'hidden'; el('msx').focus(); }
function hide(){ el('msh').hidden = true; document.body.style.overflow = ''; OPEN = null; }
el('msx').onclick = hide;
el('msh').addEventListener('click', e => { if (e.target.id === 'msh') hide(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !el('msh').hidden) hide(); });

/* ---------- одна кнопка «Похожие движения», внутри — футбол и баскетбол, как у «📺 ТВ» ---------- */
const _bt = buildTabs;
buildTabs = function(){
  _bt.apply(this, arguments);
  const t = el('tabs'), a = t.querySelector(`button[data-v="${V}"]`), b = t.querySelector(`button[data-v="${VB}"]`), on = MV.includes(view), n = x => +x.querySelector('span').textContent || 0;
  if (!a || !b) return;
  const f = n(a), k = n(b); b.remove(); a.querySelector('span').textContent = f + k; a.append(on ? ' ▴' : ' ▾'); a.setAttribute('aria-pressed', on);
  if (on){ const s = el('tabs2'); s.hidden = false; s.innerHTML = [[V, '⚽ Футбол', f], [VB, '🏀 Баскетбол', k]].map(([v, l, c]) => `<button type="button" data-v="${v}" aria-pressed="${v === view}">${l} <span style="opacity:.6">${c}</span></button>`).join(''); }
  const h = t.onclick; el('tabs').onclick = el('tabs2').onclick = e => { h(e); if (view === VB && e.target.closest('button[data-v]')){ DQ = 't'; syncDQ(); buildTabs(); page = 0; render(); } };
};

/* ---------- после отрисовки: кнопка в строке и подпись над таблицей ---------- */
const _render = render;
render = function(){
  _render.apply(this, arguments);
  let n = el('mvnote');
  if (!MV.includes(view)){ if (n) n.remove(); return; }
  if (!n){ n = document.createElement('p'); n.id = 'mvnote'; n.className = 'mvh'; el('wrap').before(n); }
  n.textContent = view === VB ? 'Баскетбол дня, где линия сдвинулась на цифру: например, П2 было 3., стало 2. Сравниваем только с баскетболом.' : ('Матчи дня, где линия сдвинулась на цифру: например, П2 было 5., стало 4. Нажмите на итоги, чтобы увидеть похожие матчи.');
  el('tbl').tBodies[0].querySelectorAll('tr[data-pin]').forEach(tr => {
    const r = DATA[+tr.dataset.pin], t = tr.querySelector('td.mvr'); if (!r || !t) return;
    const l = similar(r), c = cnt3(l, r);
    t.innerHTML = `<button type="button" class="mvb" data-mv="${tr.dataset.pin}" aria-label="Показать похожие матчи">${l.length < MIN ? `<em>мало матчей</em>` : OUT(r).map(([m], i) => `<i${c[i] === l.length ? ' class="z"' : ''}>${m} <b>${c[i]}</b></i>`).join('')}<u>›</u></button>`;
  });
  applyLangDom();
};
el('tbl').tBodies[0].addEventListener('click', e => { const b = e.target.closest('button.mvb'); if (!b) return; e.stopPropagation(); const r = DATA[+b.dataset.mv]; if (r) show(r); });

/* ---------- «Как читать»: раздел сразу после «Нелогичного кф» ---------- */
{ const a = document.querySelector('#v-about article.about'), h = a && [...a.querySelectorAll('h3')].find(x => /Нелогичный кф/.test(x.textContent) || x.textContent === tx('🧩 Нелогичный кф'));
  const at = h && h.nextElementSibling, P = [
    ['Что сравнивается', 'Шесть цифр: П1, Х и П2 на открытии и они же перед матчем. Запись «1. / 4. / 5.» значит: П1 от 1.00 до 1.99, Х от 4.00 до 4.99, П2 от 5.00 до 5.99. Должны совпасть все шесть.'],
    ['Похожих и чем закончились', 'Сколько таких матчей нашлось и сколько раз были П1, Х и П2. Зелёным отмечен исход, который был во всех похожих матчах, если их не меньше 5. Меньше 5 — «мало матчей».'],
    ['Окно матча', 'Нажмите на итоги: откроются все рынки и список похожих матчей. Число под рынком — плюс или минус в ставках, если каждый раз ставить одну и ту же сумму по кф перед матчем. Весы показывают, к кому сдвинулась линия, зелёный кф — что зашло.'],
    ['Нажатие на весы', 'В окне матча весы можно нажать. Например, нажмите «хоз 2%»: останутся только похожие матчи, где линия сдвинулась к хозяевам на 2%, и все итоги пересчитаются по ним. Второе нажатие возвращает весь список.'],
    ['Баскетбол отдельно', 'Внутри вкладки две кнопки: футбол и баскетбол. Они не смешиваются. В баскетболе нет ничьей, поэтому сравниваются четыре цифры: П1 и П2 на открытии и перед матчем.'],
    ['Когда смотреть', 'Пока кф двигается, набор похожих матчей может измениться. Окончательным он становится, когда у матча появилась снежинка ❄ с временем: кф на сайте зафиксирован.'],
    ['Без данных из будущего', 'Берутся только матчи, которые начались хотя бы за 3 часа до этого, то есть уже закончились. Для сыгранных матчей правило то же, поэтому их цифры не подгоняются задним числом.'],
    ['Что это не значит', 'Это не прогноз и не совет ставить. База пока небольшая, и даже 6 из 6 может быть совпадением. Смотрите вместе с категорией, местами и «Решением».']];
  const html = `<h3 id="how-mov">⚖ Похожие движения</h3><p>Вкладка собирает футбольные матчи дня, в которых линия сдвинулась так, что у П1, Х или П2 поменялась первая цифра. Для каждого показано, чем раньше заканчивались матчи с точно таким же движением.</p><dl>${P.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>`;
  if (at) at.insertAdjacentHTML('afterend', html); else if (a) a.insertAdjacentHTML('beforeend', html); }

if (typeof DATA !== 'undefined' && DATA.length){ buildTabs(); render(); }
applyLangDom();
})();
