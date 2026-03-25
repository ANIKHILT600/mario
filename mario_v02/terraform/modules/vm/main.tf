# ==============================================================
# / modules / vm / main.tf
# ==============================================================
resource "google_compute_instance" "jump_server" {
  name         = "gke-jump-server"
  machine_type = var.machine_type
  zone         = var.zone

  tags = ["jump-server"]

  boot_disk {
    initialize_params {
      image = "debian-cloud/debian-11"
      size  = 20
    }
  }

  network_interface {
    network    = var.network_id
    subnetwork = var.subnetwork_id
  }

  service_account {
    email  = var.service_account_email
    scopes = ["cloud-platform"]
  }

  metadata_startup_script = file("${path.module}/scripts/userdata.sh")
}
