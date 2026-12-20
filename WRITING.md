# Writing the Cendekia guide

How pages in `content/` are chosen, ordered and written. The look is in [DESIGN.md](DESIGN.md); the layout and tools are
in [README.md](README.md).

## Who reads it

School staff and parents, in Bahasa Indonesia, often on a phone between tasks. They come with a job to do ("catat
setoran kelas", "kenapa saldo belum bertambah") and leave once it is done. Write for that job, not for the product.

## Four kinds of page

The guide follows [Diátaxis](https://diataxis.fr/): every page is one kind, and pages link to each other instead of
mixing kinds.

| Kind | Answers | In this guide | Title |
| --- | --- | --- | --- |
| Tutorial | "Saya baru mulai, apa dulu?" | `mulai/`, such as Persiapan sekolah | A goal: "Menyiapkan sekolah sebelum hari pertama" |
| How-to | "Bagaimana cara ...?" | `tabungan/`, `data-induk/`, `administrasi/` | A verb: "Mencatat setoran kelas" |
| Reference | "Apa arti ...?" | `bantuan/`, tables of rules and messages | A noun: "Arti pesan di layar" |
| Explanation | "Kenapa begini?" | `tabungan/index`, `mulai/peran` | "Cara kerja ...", or the concept |

End-to-end journeys in `alur/` are tutorials that follow one piece of work across roles, from the person who starts
it to the result (a school day, a new pupil, a withdrawal, a class activity, the year-end payout, a new staff member).
Each step names its actor and links to the how-to page.

Role guides in `peran/` are the entry for each reader: what that role does every day, sometimes, and never, each line
linking to the how-to page. They hold no steps of their own.

## Order

The sidebar is role first and set in `blume.config.ts` (`navigation.sidebar`): after Mulai, each role has a group whose
root is its role guide and whose items are every guide that role follows, in the order of its day. A guide used by
several roles is one page listed under each. Alur lengkap, Semua topik (every page once, by feature) and Bantuan
follow. A new page is added to its topic group and to the group of every role that uses it.

- Inside Tabungan siswa, groups follow the money: rekening dan kartu, setoran, serah terima dan tutup kas, penarikan
  dan potongan, laporan dan rekonsiliasi.
- Folders still list their pages in `meta.ts`, which sets the previous and next links and section listings.

## A how-to page

```mdx
---
title: Mencatat setoran kelas          # verb first, the task in the reader's words
sidebar:
  label: Setoran kelas                 # short noun for the sidebar
description: One sentence: who does what, and what it leaves behind.
icon: users-round                      # a Lucide icon
---

One or two sentences on what the task does.

<Spec brief rows={[["Siapa", "..."], ["Kapan", "..."], ["Perlu ada", "..."], ["Hasilnya", "..."]]} />

<Shot id="..." alt="What the picture shows, in words." />

<Steps>
  <Step title="Buka Setoran hari ini">...</Step>   # one action per step, imperative or "Actor verbs"
</Steps>

## Kasus                                # a table: Situasi | Yang terjadi, the cases the app handles differently
```

"Perlu ada" lists only what must exist before the first step. Leave a row out rather than fill it with a guess.

## Voice

Cendekia's guide sounds like a patient colleague at the school office: clear, calm and on the reader's side. Many
readers are not used to software, and some read on a small phone, so the words carry the help.

- **Clear, not technical.** Everyday Indonesian. A term the app uses (rombel, serah terima, rekonsiliasi) is explained in
  plain words the first time a page uses it. Internal words (akun penampung, entri pembalik, unit, persona) never appear.
- **Helpful, not bossy.** Say what the reader can do next, especially when something goes wrong. No blame and no
  "oops": "Hari ini sudah dikunci. Transaksi baru masuk ke hari sekolah berikutnya", not "Transaksi gagal".
- **Calm about money.** Money pages are serious and plain. Say what happens to the money and who can see it.
- **Reassuring where it matters.** When a page could worry the reader (a difference in the count, a locked PIN), say
  what is safe: "tidak ada yang hilang dari catatan".

These follow Apple's Human Interface Guidelines on writing (be clear, write for everyone, be action oriented, give
clear next steps, write error messages that help) and the writing-for-users rules (lead with the reader's goal, fewest
words, active voice, one term per concept, no directional words).

## Words

- Address the reader as "Anda". Name the actor in every step: "Bendahara menghitung", not "dihitung".
- Quote buttons and pages exactly as the app shows them, in bold: **Simpan**, **Tugas**.
- One term per idea, as the [glosarium](content/bantuan/glosarium.mdx) defines it. Explain a term the first time a page
  uses it, or link to the glosarium.
- Put the answer first. A sentence that does not change what the reader does next goes.
- The description says what the reader gets from the page ("Cara ..."); the first paragraph adds why it matters. They
  never repeat each other.
- Tables of special situations are headed "Situasi khusus" and say what happens, and what to do when it is not
  obvious.
- Lists and tables only when the reader scans or compares. Steps are numbered by `<Steps>`.
- No "di atas" or "di bawah": link or name the section.
- Messages are quoted with their wording, and every message on [Arti pesan di layar](content/bantuan/pesan.mdx) says
  what it means and what to do next.

## Facts

Product facts come from the platform specs (`docs/specs` in cendekia-app/platform). A value that is not known is left
out, not guessed. When the screenshots and a spec disagree, the text follows the spec and the difference is reported,
not papered over.

## Pictures

Every `<Shot>` comes from `npm run screens` and shows synthetic data. Its `alt` says what the picture shows, so a reader
who cannot see it loses nothing. Crop to the panel the page is about; a picture of the whole app only where the page is
about the whole app.
