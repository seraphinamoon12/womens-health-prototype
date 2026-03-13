output "instance_id" {
  description = "EC2 instance ID."
  value       = aws_instance.app.id
}

output "public_ip" {
  description = "Elastic IP attached to the instance."
  value       = aws_eip.app.public_ip
}

output "public_dns" {
  description = "Public DNS name assigned by AWS."
  value       = aws_instance.app.public_dns
}

output "ssh_command" {
  description = "SSH command using the imported key pair."
  value       = "ssh ubuntu@${aws_eip.app.public_ip}"
}

output "site_url" {
  description = "Expected application URL."
  value       = var.domain_name != "" ? "https://${var.domain_name}" : "http://${aws_eip.app.public_ip}"
}
