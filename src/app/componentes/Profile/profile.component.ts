import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UsuarioService } from '../../servicios/usuario';
import { TokenService } from '../../servicios/token.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {

  protected usuarioService = inject(UsuarioService);
  protected tokenService = inject(TokenService);

  userData: any = {
    id: '',
    nombre: '',
    telefono: '',
    correoElectronico: ''
  };

  editMode = false;
  nuevaContrasenia = '';

  ngOnInit(): void {
    this.cargarDatosUsuario();
  }

  cargarDatosUsuario(): void {
    const tokenData = this.tokenService.getAllTokenData();
    if (tokenData) {
      this.usuarioService.obtenerInformacionUsuario(tokenData.id).subscribe({
        next: (data) => this.userData = data,
        error: (err) => console.error('Error cargando perfil:', err)
      });
    }
  }

  habilitarEdicion(): void {
    this.editMode = true;
  }

  guardarCambios(): void {
    const editarDto = {
      id: this.userData.id,
      nombre: this.userData.nombre,
      telefono: this.userData.telefono,
      contrasenia: this.nuevaContrasenia || undefined
    };

    this.usuarioService.editarUsuario(editarDto).subscribe({
      next: () => {
        Swal.fire('Actualizado', 'Tu perfil fue actualizado correctamente', 'success');
        this.editMode = false;
        this.nuevaContrasenia = '';
      },
      error: () => Swal.fire('Error', 'No se pudo actualizar el perfil', 'error')
    });
  }

  confirmarInactivarCuenta(): void {
    Swal.fire({
      title: '¿Estás seguro?',
      text: 'Tu cuenta será desactivada. Esta acción es irreversible.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, inactivar cuenta',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.inactivarCuenta();
      }
    });
  }

  inactivarCuenta(): void {

    this.usuarioService.inactivarCuenta(this.userData.id).subscribe({
      next: (data) => {
        Swal.fire('Cuenta inactivada', 'Tu cuenta ha sido desactivada correctamente', 'success');
      },
      error: (err) => {
        console.error('Error al inactivar cuenta:', err);
        Swal.fire('Error', 'No se pudo inactivar la cuenta', 'error');
      }
    });
  }
}
