<div align="center">

<a href="#profile"><img src="assets/hero.svg" width="100%" alt="M Ali Awan, full-stack developer. An animated dusk scene: a low-poly moon turns above a city while a figure works on a laptop on a rooftop beside a cat. I build full-stack products, the cloud they run on, and models that sharpen medical scans."></a>

<a href="#profile"><img src="assets/nav-profile.svg" height="44" alt="Profile, 19:20"></a>
<a href="#stack"><img src="assets/nav-stack.svg" height="44" alt="Stack, 21:30"></a>
<a href="#work"><img src="assets/nav-work.svg" height="44" alt="Work, 02:10"></a>
<a href="#contact"><img src="assets/nav-contact.svg" height="44" alt="Contact, 05:52"></a>

<sub>This page runs from dusk to dawn. Pick a time to jump there, or scroll and open the cards as you go.</sub>

</div>

## Profile

I'm a full-stack developer from Lahore with a computer science degree from FAST-NUCES. I work as an engineer on an AI product team, where I build multi-tenant AI tools, run them on AWS and keep them secure.

My final-year project trained diffusion models to sharpen low-resolution medical scans, and I still like the work that sits between product engineering and machine learning.

- **Building now:** LLM systems that have to hold up in production, which means gateways, cost tracking and guardrails.
- **Ask me about:** FastAPI, Next.js, Terraform on AWS, or PyTorch.
- **Outside work:** a campus meetup app with a 3D map, built with a friend in React Native, three.js and Go.

<a name="rule-1"><img src="assets/rule.svg" width="100%" alt=""></a>

## Stack

<img src="assets/stack.svg" width="100%" height="423" alt="A rotating 3D model of my stack in five layers. Interface: React, Next.js, TypeScript, Tailwind CSS, React Native. API: FastAPI, Rails, Go, Node.js, WebSockets. Intelligence: PyTorch, diffusion models, RAG, LLM gateways, MCP. Data and queues: PostgreSQL, Redis, MongoDB, Celery, SQS. Cloud: AWS ECS Fargate, Terraform, Docker, GitHub Actions.">

<details>
<summary><b>Everything in each layer</b></summary>

<br>

| Layer | What I use |
|---|---|
| Languages | Python, TypeScript, JavaScript, Ruby, Go, C++, Solidity, SQL |
| Interface | React, Next.js, Tailwind CSS, React Query, Vite, React Native with Expo, three.js |
| API | FastAPI, Rails, Go, Node.js and Express, Django, WebSockets, OpenAPI |
| Intelligence | PyTorch, diffusion models and GANs, scikit-learn, retrieval-augmented generation, LiteLLM gateways, MCP servers, the OpenAI, Anthropic and Gemini APIs |
| Data and queues | PostgreSQL (Aurora, PostGIS), MongoDB (DocumentDB), MySQL, Redis, Celery, SQS |
| Cloud | AWS (ECS Fargate, ALB, WAF, Lambda, Secrets Manager), Terraform, Docker, GitHub Actions |
| Quality and security | pytest, Vitest, Playwright, fixing penetration-test findings, dependency and image scanning, SOC 2 evidence |

</details>

<a name="rule-2"><img src="assets/rule.svg" width="100%" alt=""></a>

## Work

Four bodies of work. Each card opens.

<details>
<summary><a name="diffusion"><img src="assets/card-diffusion.svg" width="93%" align="middle" alt="Diffusion models for medical imaging. A time-conditioned U-Net that rebuilds sharp 512 by 512 scans from noise."></a></summary>

<br>

| Project | What it is |
|---|---|
| [medical-image-super-resolution-diffusion](https://github.com/maliawan0/medical-image-super-resolution-diffusion) | My final-year project. A denoising diffusion model with a time-conditioned U-Net that reconstructs high-resolution medical scans from low-resolution input, at 512×512. |
| [medical-image-super-resolution-srgan](https://github.com/maliawan0/medical-image-super-resolution-srgan) | The SRGAN baseline the project was measured against, kept as the documented comparison for why diffusion won. |

</details>

<details>
<summary><a name="products"><img src="assets/card-products.svg" width="93%" align="middle" alt="Products built end to end. Booking systems, APIs and research tools, from schema to shipped UI."></a></summary>

<br>

| Project | What it is |
|---|---|
| [multiomic-data-orchestrator](https://github.com/maliawan0/multiomic-data-orchestrator) | Deterministic metadata harmonization for FFPE multiomic studies. It validates referential integrity across a Block, Slide, ROI, Library and Run model and holds the export until every blocker clears. FastAPI and React. |
| [ai-commercial-query-detection](https://github.com/maliawan0/ai-commercial-query-detection) | Reads a film script and surfaces brand-integration opportunities with their budget impact, exportable as a sponsor evidence pack. FastAPI, MongoDB and React. |
| [cinema-booking-system-rails](https://github.com/maliawan0/cinema-booking-system-rails) | Cinema ticketing with a full venue hierarchy and seat-level reservations. Rails, Devise, CanCanCan and background jobs. |
| [fitness-tracker-api-rails](https://github.com/maliawan0/fitness-tracker-api-rails) | A Rails 8 JSON API with hand-rolled JWT auth, workout tracking, analytics and recommendations. Dockerized, deployed with Kamal, tested in CI. |
| [instagram-clone-mern](https://github.com/maliawan0/instagram-clone-mern) | A social app on the MERN stack with JWT auth, posts, follows and an AI chat-support page. |
| [election-voting-dapp-solidity](https://github.com/maliawan0/election-voting-dapp-solidity) | An Ethereum voting DApp where one address, one vote is enforced in the contract, not the UI. Solidity, Truffle and web3.js. |

</details>

<details>
<summary><a name="production"><img src="assets/card-production.svg" width="93%" align="middle" alt="AI systems in production. Multi-tenant AI platforms, an LLM gateway and pricing pipelines on AWS."></a></summary>

<br>

This is my day job, so the repositories are private. What I worked on there:

- **A multi-tenant AI portal.** Sign-in, a retrieval-augmented chatbot, MCP tool servers and per-organisation model policy. Next.js, FastAPI, DocumentDB, and Terraform on ECS.
- **A self-hosted LLM gateway.** Per-app keys and cost tracking on LiteLLM. I moved production traffic onto it in stages, behind a kill switch.
- **A marketplace pricing engine.** An LLM reads each listing and background workers price it against past sales. I moved its production stack to ARM64 Fargate and closed a full round of penetration-test findings.
- **An embeddable feedback widget.** A React package with screen recording and live dictation, shipped as a versioned package across more than 40 releases.
- **A legal-source pipeline.** It turns official legal texts into a structured dataset with source tracking, shown in an annotated reader.

</details>

<details>
<summary><a name="search"><img src="assets/card-search.svg" width="93%" align="middle" alt="Search, data mining and ML. A-star pathfinding, alpha-beta pruning, classifiers and clustering on real data."></a></summary>

<br>

| Project | What it is |
|---|---|
| [apartment-rent-price-prediction](https://github.com/maliawan0/apartment-rent-price-prediction) | Five classifiers, two clustering algorithms and a rent regressor on the UCI Apartments for Rent dataset. |
| [artificial-intelligence-coursework](https://github.com/maliawan0/artificial-intelligence-coursework) | A\* shortest path, hill climbing, and Tic-Tac-Toe with alpha-beta pruning. |
| [code-vulnerability-analyzer](https://github.com/maliawan0/code-vulnerability-analyzer) | A two-stage JavaScript vulnerability analyzer: Gemini extracts the vulnerable snippets, then a dual-head BERT classifier assigns type and severity. A team course project. |
| [streamlit-data-dashboards](https://github.com/maliawan0/streamlit-data-dashboards) | Streamlit apps, including a dashboard that takes any CSV through upload, explore, filter and visualize. |
| [nlp-coursework](https://github.com/maliawan0/nlp-coursework) | Word-similarity measures, stock sentiment analysis and LSTM sequence models. |

<details>
<summary><b>More coursework from FAST-NUCES</b></summary>

<br>

- [machine-learning-coursework](https://github.com/maliawan0/machine-learning-coursework): supervised learning on the Adult, Iris and Used Cars datasets
- [data-mining-coursework](https://github.com/maliawan0/data-mining-coursework): preprocessing through clustering and association rules
- [information-security-coursework](https://github.com/maliawan0/information-security-coursework): Kali Linux lab work
- [computer-networks-coursework](https://github.com/maliawan0/computer-networks-coursework): UDP socket programming
- [web-programming-practice](https://github.com/maliawan0/web-programming-practice): vanilla HTML, CSS and JavaScript exercises
- [ai-lab-exercises](https://github.com/maliawan0/ai-lab-exercises), [python-latin-square-assignment](https://github.com/maliawan0/python-latin-square-assignment) and [django-starter-app](https://github.com/maliawan0/django-starter-app)

</details>

</details>

<a name="rule-3"><img src="assets/rule.svg" width="100%" alt=""></a>

## Activity

<img src="profile-3d-contrib/profile-night-city.svg" width="100%" alt="My GitHub contributions over the past year, drawn as a 3D city of towers.">

<a name="rule-4"><img src="assets/rule.svg" width="100%" alt=""></a>

## Contact

<div align="center">

<img src="assets/outro.svg" width="100%" alt="An animated dawn scene: the sun rises behind a railway viaduct while a lit train crosses in front of it. The card reads tsuzuku, to be continued.">

<a href="https://www.linkedin.com/in/m-ali-awan-3a438a204/"><img src="assets/link-linkedin.svg" height="44" alt="LinkedIn"></a>
<a href="mailto:aliawan3032@gmail.com"><img src="assets/link-email.svg" height="44" alt="Email"></a>
<a href="https://leetcode.com/maliawan0"><img src="assets/link-leetcode.svg" height="44" alt="LeetCode"></a>
<a href="https://www.hackerrank.com/aliawan3032"><img src="assets/link-hackerrank.svg" height="44" alt="HackerRank"></a>

<sub>Every picture on this page is an SVG written by <a href="scripts/build.mjs">a small Node script</a> in this repo. The moon and the stack are real 3D, projected at build time and baked into keyframes.</sub>

</div>
