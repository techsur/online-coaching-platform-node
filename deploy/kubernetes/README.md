# Kubernetes Mode

This deployment mode is structured as:

- `base/`: reusable deployments, services, and ingress defaults
- `overlays/development/`: ready-to-edit development overlay
- `overlays/production/`: ready-to-edit production overlay

Only update the overlay config files to move between environments:

- `runtime.env`
- `runtime.secrets.env`
- `ingress-patch.yaml`
- `kustomization.yaml`
