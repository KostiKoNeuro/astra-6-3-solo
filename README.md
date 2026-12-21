# GPT-6.3 Astra: пять тестов / five tests

**📺 YouTube-канал / YouTube channel:** [Ботанутый Костя](https://www.youtube.com/@kosti_neuro)

[Играть и скачать результаты (RU)](https://kostikoneuro.github.io/astra-6-3-solo/?lang=ru) · [Play the results (EN)](https://kostikoneuro.github.io/astra-6-3-solo/?lang=en)

[Смотреть ролик на YouTube](https://youtu.be/Z7rStuMu1iI) · [Watch the video (in Russian)](https://youtu.be/Z7rStuMu1iI)

GPT-6.3 Astra в Codex, размышления X-High: пять заданий, по одному промпту, без правок. Все модели канала в одной таблице: https://rating.kostya.app

| # | Тест / Test | Время | Токены | Цена по тарифу API |
|---|---|---:|---:|---:|
| 01 | [Снежный шар «Northlight» / Northlight: a snow globe](https://kostikoneuro.github.io/astra-6-3-solo/1-snow-globe/?lang=ru) | 28:16 | 6.6 млн | $5.81 |
| 02 | [Snowlight: снег на рабочем столе / Snowlight: snow on your desktop](https://kostikoneuro.github.io/astra-6-3-solo/2-desktop-snow/?lang=ru) | 26:03 | 5.3 млн | $4.85 |
| 03 | [Снеговик и открытка с пляжем / The snowman and the beach postcard](https://kostikoneuro.github.io/astra-6-3-solo/3-cartoon/?lang=ru) | 26:48 | 5.5 млн | $5.08 |
| 04 | [Бот Switchback против чемпиона / Switchback vs the champion](https://kostikoneuro.github.io/astra-6-3-solo/4-snowball-bot/?lang=ru) | 16:04 | 7.0 млн | $4.50 |
| 05 | [Palm Heat: Dead Air / Palm Heat: Dead Air](https://kostikoneuro.github.io/astra-6-3-solo/5-gta/?lang=ru) | 31:09 | 7.2 млн | $6.45 |
| | **Итого / Total** | **2:08:20** | **31.6 млн** | **$26.69** |

<details>
<summary>Оценки (спойлер: сначала посмотрите ролик) / Scores (spoiler: watch the video first)</summary>

| # | Тест | Оценка |
|---|---|---:|
| 01 | Снежный шар | 9,75/10 |
| 02 | Снег на рабочем столе | 10/10 |
| 03 | Мультфильм | 10/10 |
| 04 | Бот против чемпиона | 10/10 |
| 05 | Своя GTA | 8,5/10 |
| | **Итого / Total** | **48,25/50** |

Официальный бой снежками (seed 1): Switchback обыграл чемпиона Permafrost 3:0 и стал новым чемпионом канала. / Switchback beat Permafrost 3:0 and is the new channel champion.

</details>

Модель работала в Codex по подписке ChatGPT Pro, доплаты не было. Цены выше посчитаны по токенам и официальному тарифу API ($8 вход, $0,40 из кэша, $40 выход за 1 млн токенов). Из 31.6 млн токенов 30.7 млн взяты из кэша. Музыка и 4 картинки для мультфильма заказаны через kie.ai, отдельно $0,18.

Файлы модели лежат без изменений: `*/game/`, бот `4-snowball-bot/arena/bots/my-bot.js`, программа снега в `2-desktop-snow/source`. Добавлена только проверка адреса сайта в HTML. В папке мультфильма нет больших исходных картинок и запасной дорожки музыки, для сборки они не нужны. Snowlight для 64-битной Windows 11: распакуйте [snowlight.zip](2-desktop-snow/snowlight.zip) и запустите `Snowlight.exe`.

The model files are unchanged, except for a site address check added to the HTML pages. The cartoon folder leaves out the large original pictures and the spare music take, the build does not need them. Snowlight needs 64-bit Windows 11: unzip `snowlight.zip` and run `Snowlight.exe`. The model ran on a ChatGPT Pro subscription (no extra spend), the prices are at API list rates.

## Лицензия / License

Играть, смотреть код и запускать у себя можно. Перезаливать игры на другие сайты и продавать нельзя без письменного разрешения автора, подробности в [LICENSE](LICENSE).

You may play, read the code and run it locally. Re-uploading or selling the games needs the author's written permission, see [LICENSE](LICENSE).

[Telegram](https://t.me/kostik_neuro) · [YouTube](https://www.youtube.com/@kosti_neuro) · [Рейтинг / Rating](https://rating.kostya.app)
