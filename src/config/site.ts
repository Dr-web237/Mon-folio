/**
 * Central site configuration.
 * Every component reads from here,
 * so there is a single source of truth for identity and contact links.
 */

export interface SiteConfig {
  name: string;
  shortName: string;
  title: string;
  tagline: string;
  description: string;
  location: string;
  availability: string;
  url: string;
  links: {
    github: string;
    linkedin: string;
    email: string;
    whatsapp: string;
    resume: string;
  };
  phone: {
    display: string;
    e164: string;
  };
}

const WHATSAPP_NUMBER = '201150485198';

export const site: SiteConfig = {
  name: 'Andre Gael Ekoumou Mvolo',
  shortName: 'Andre Ekoumou',
  title: 'DevOps, Cloud & DevSecOps Engineer',
  tagline: 'I design, automate and secure production-grade cloud infrastructure and CI/CD pipelines.',
  description:
    'Andre Gael Ekoumou Mvolo — DevOps, Cloud & DevSecOps Engineer delivering production-grade automation on AWS, Terraform, Kubernetes and GitOps, with security built into every CI/CD pipeline. Available for remote roles and freelance contracts.',
  location: 'Cairo, Egypt',
  availability: 'Available for Remote Roles & Freelance',
  // TODO: keep in sync with `site` in astro.config.mjs
  url: 'https://andre-ekoumou.dev',
  links: {
    github: 'https://github.com/Dr-web237',
    linkedin: 'https://www.linkedin.com/in/pipo-andre-gael-ekoumou-mvolo/',
    email: 'andre.ekoumou@enspy-uy1.cm',
    whatsapp: `https://wa.me/${WHATSAPP_NUMBER}`,
    // Drop the PDF into /public with exactly this filename.
    resume: '/resume-andre-gael-ekoumou-mvolo.pdf',
  },
  phone: {
    display: '+20 115 048 5198',
    e164: `+${WHATSAPP_NUMBER}`,
  },
};

export const nav = [
  { label: 'Projects', href: '/projects' },
  { label: 'Stack', href: '/#stack' },
  { label: 'Architecture', href: '/architecture' },
  { label: 'Contact', href: '/#contact' },
] as const;

export interface StackCategory {
  id: string;
  title: string;
  prompt: string;
  items: { name: string; detail?: string }[];
}

/** Core technical stack — categorised, deliberately without subjective "skill %" bars. */
export const stack: StackCategory[] = [
  {
    id: 'cloud',
    title: 'Cloud & Infrastructure',
    prompt: 'aws sts get-caller-identity',
    items: [
      { name: 'AWS', detail: 'EC2 · S3 · VPC · IAM · EKS' },
      { name: 'Linux', detail: 'systemd · bash · hardening' },
      { name: 'Networking', detail: 'TCP/IP · DNS · HTTP/S' },
    ],
  },
  {
    id: 'iac',
    title: 'IaC & Configuration',
    prompt: 'terraform plan',
    items: [
      { name: 'Terraform', detail: 'modules · remote state' },
      { name: 'Ansible', detail: 'roles · idempotent playbooks' },
    ],
  },
  {
    id: 'containers',
    title: 'Containers & Orchestration',
    prompt: 'kubectl get pods -A',
    items: [
      { name: 'Docker', detail: 'multi-stage · non-root' },
      { name: 'Kubernetes', detail: 'RBAC · NetworkPolicy' },
      { name: 'Helm', detail: 'charts · values overlays' },
    ],
  },
  {
    id: 'cicd',
    title: 'CI/CD & GitOps',
    prompt: 'argocd app sync',
    items: [
      { name: 'GitHub Actions' },
      { name: 'GitLab CI' },
      { name: 'Jenkins' },
      { name: 'ArgoCD', detail: 'GitOps' },
    ],
  },
  {
    id: 'devsecops',
    title: 'DevSecOps & Security',
    prompt: 'trivy image --severity CRITICAL',
    items: [
      { name: 'Trivy', detail: 'SCA · image · IaC' },
      { name: 'SonarQube', detail: 'SAST · quality gates' },
      { name: 'Gitleaks / TruffleHog', detail: 'secret scanning' },
      { name: 'OWASP ZAP', detail: 'DAST' },
      { name: 'Kyverno', detail: 'policy-as-code' },
    ],
  },
  {
    id: 'observability',
    title: 'Observability',
    prompt: 'curl -s :9090/-/healthy',
    items: [
      { name: 'Prometheus', detail: 'metrics · alerting' },
      { name: 'Grafana', detail: 'dashboards' },
      { name: 'ELK / Loki', detail: 'centralised logs' },
    ],
  },
];
