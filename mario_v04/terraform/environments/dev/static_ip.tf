# ==============================================================
# / environments / dev / static_ip.tf
# ==============================================================
# Provisions a permanent Google Cloud Load Balancer Global IP
# so that our custom domain A-Record never breaks!
# ==============================================================

resource "google_compute_global_address" "mario_lb_ip" {
  name         = "mario-global-ip"
  project      = var.project_id
  description  = "Permanent Global Anycast IP for Mario Game Ingress"
}

output "mario_public_static_ip" {
  description = "The permanent IPv4 address for your A-Record"
  value       = google_compute_global_address.mario_lb_ip.address
}
