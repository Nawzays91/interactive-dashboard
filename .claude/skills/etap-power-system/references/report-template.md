# Power System Study Report Template

Use this structure for any ETAP study report. Adjust headings to the study type. Write in the language the user asks for. When the user writes in Indonesian, Indonesian section names are given in brackets.

## Structure

1. **Cover page**: project, document number, revision, date, prepared/checked/approved.
2. **Executive Summary** [Ringkasan Eksekutif]: purpose, key findings (violations count), main recommendations, in one page.
3. **Introduction** [Pendahuluan]: background, scope, objectives.
4. **References and Standards** [Acuan dan Standar]: drawings, data sources, standards (with edition year), ETAP version.
5. **System Description** [Deskripsi Sistem]: sources, voltage levels, main equipment, operating modes. Include the simplified single-line diagram.
6. **Input Data and Assumptions** [Data Masukan dan Asumsi]: table of data with source. Mark every assumed or typical value clearly.
7. **Methodology** [Metodologi]: study type, method (for example Newton-Raphson, IEC 60909 cmax), study cases and scenarios, acceptance criteria table.
8. **Results** [Hasil]: tables per scenario with value, limit, status. Graphs where useful (TCC, motor start curves, frequency scan).
9. **Discussion** [Pembahasan]: interpret violations and their causes.
10. **Conclusions and Recommendations** [Kesimpulan dan Rekomendasi]: numbered, concrete, with priority.
11. **Appendices** [Lampiran]: full ETAP reports, one-line with results, input data reports, setting tables, label samples.

## Results table pattern

| Bus / Element | Value | Limit | Status |
|---|---|---|---|
| BUS-MV-01 | 97.8 % | 95 to 105 % | OK |
| TR-02 | 104 % | ≤ 100 % | Violation |

## Writing rules

- Every number has a unit and, for per unit values, a base.
- State the ETAP version and study case names so results can be reproduced.
- Separate facts (results) from judgement (discussion).
- Do not invent data, events or findings. If a value came from an assumption, say so in the text and in the assumptions table.
- Recommendations must be actionable (what, where, by how much).
