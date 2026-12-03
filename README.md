# Academic website

Quarto source renders to docs for GitHub Pages.

## Interactive explainer

what-i-do.qmd contains the narrative. interactive/models.mjs contains pure scientific calculations; interactive/explainer.mjs handles native controls and SVG plots. No external JavaScript dependencies. Run node --test tests/*.test.mjs, then quarto render.

All data and doses are fictional. Five core sections and two optional advanced sections. Bayesian bands exclude measurement and structural uncertainty. The study precision example assumes a homogeneous population and estimates only clearance; it is not population-PK power. The Emax reference is predefined, not fitted. GP hyperparameters are visitor-selected. Tests cover numerical PK integration, steady-state superposition, distribution moments, posterior recovery, dose objective enumeration and analytic GP conditioning.

Local review only: no deployment of this page yet. Additional cross-browser and independent scientific review recommended before formal teaching use.
