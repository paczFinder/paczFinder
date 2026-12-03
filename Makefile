CLUSTER = dev-cluster

up:
	kind create cluster --name $(CLUSTER) --image kindest/node:v1.31.4 --wait 5m --config kind-config.yaml || true
	kubectl wait --for=condition=Ready nodes --all --timeout=120s
	$(MAKE) monitoring
	skaffold dev

down:
	kind delete cluster --name $(CLUSTER)

monitoring:
	helm repo add prometheus-community https://prometheus-community.github.io/helm-charts || true
	helm repo update prometheus-community
	helm upgrade --install kube-prometheus-stack prometheus-community/kube-prometheus-stack 		--namespace monitoring --create-namespace 		-f infra/monitoring/kube-prometheus-stack-values.yaml 		--wait --timeout 10m

monitoring-down:
	helm uninstall kube-prometheus-stack --namespace monitoring || true

.PHONY: up down monitoring monitoring-down