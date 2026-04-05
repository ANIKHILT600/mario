# ==============================================================
# / modules / vm / main.tf
# ==============================================================

resource "google_compute_instance" "vm" {
    name           = var.vm_name
    machine_type   = var.machine_type
    zone           = var.zone

    tags           = [var.vm_name]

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
        email    = var.service_account_email
        scopes    = ["cloud-platform"]
    }

    metadata_startup_script = file("${path.module}/scripts/${var.startup_script_filename}")
}
