using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RestaurantService.Models
{
    public class Order
    {
        [Key]
        [Column("order_id")]
        public int OrderId { get; set; }

        [Column("user_id")]
        public int UserId { get; set; }

        [Column("restaurant_id")]
        public int RestaurantId { get; set; }

        [Column("total_amount")]
        public decimal TotalAmount { get; set; }

        [Column("order_status")]
        public string OrderStatus { get; set; } // Pending, Accepted, Rejected

        [Column("order_date")]
        public DateTime OrderDate { get; set; } = DateTime.Now;
    }
}