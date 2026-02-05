using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AuthService.Models
{
    public class User
    {
        [Key]
        [Column("user_id")] // Maps C# UserId to DB user_id
        public int UserId { get; set; }

        [Column("email")]
        public string Email { get; set; }

        [Column("password")]
        public string Password { get; set; }

        [Column("first_name")]
        public string FirstName { get; set; }

        [Column("last_name")] // If you have this property
        public string LastName { get; set; }

        [Column("role_id")]
        public int RoleId { get; set; }
        
        [Column("is_active")]
        public bool IsActive { get; set; }

        [ForeignKey("RoleId")]
        public Role Role { get; set; }
    }
}